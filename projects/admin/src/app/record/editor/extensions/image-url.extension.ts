// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { AbstractControl } from '@angular/forms';
import { ConfigOption, FormlyFieldConfig } from '@ngx-formly/core';
import { _, TranslateService } from '@ngx-translate/core';
import { catchError, isObservable, map, merge, Observable, of, switchMap, tap, timeout, timer } from 'rxjs';
import { fromFetch } from 'rxjs/fetch';

export type ImageUrlValidatorOptions = {
  /** Key of the URL in the object value */
  key: string;
  /** Check the URL only when all these keys have one of the given values */
  when?: Record<string, unknown[]>;
};

/** Why an image cannot be displayed */
export type ImageUrlCause = 'forbidden' | 'notFound' | 'notImage' | 'unreachable' | 'notDisplayable';

/** Error value given by Formly to the validator, and then to the error message */
export type ImageUrlError = { cause?: ImageUrlCause; host?: string };

const messages: Record<ImageUrlCause | 'default', string> = {
  forbidden: _(
    'The server {{host}} does not allow its images to be displayed on other sites. Use an image from another source.',
  ),
  notFound: _('No image exists at this address. Check the address.'),
  notImage: _('This address is a web page, not an image. Right-click on the image and choose "Copy image address".'),
  unreachable: _('The server {{host}} cannot be reached. Check the address or try again later.'),
  notDisplayable: _(
    'This image cannot be displayed. Check that the address is the image itself, not a web page; otherwise, the server {{host}} does not allow its images to be displayed on other sites.',
  ),
  default: _('This image cannot be displayed. Check the address or use an image from another source.'),
};

/** Maximum time in milliseconds to wait for each request to the remote server */
const REQUEST_TIMEOUT = 5000;

/**
 * Load an image in the browser, as it would be displayed.
 * @param url - the image URL
 * @param requestTimeout - maximum time in milliseconds to wait for the image
 * @returns an observable emitting true if the image can be displayed
 */
export function loadImage(url: string, requestTimeout = REQUEST_TIMEOUT): Observable<boolean> {
  return new Observable<boolean>((subscriber) => {
    const image = new Image();
    image.onload = () => {
      subscriber.next(image.naturalWidth > 0);
      subscriber.complete();
    };
    image.onerror = () => {
      subscriber.next(false);
      subscriber.complete();
    };
    image.src = url;
    return () => {
      image.onload = image.onerror = null;
    };
  }).pipe(timeout({ first: requestTimeout, with: () => of(false) }));
}

/**
 * Find why an image cannot be displayed.
 *
 * The response can be read only if the remote server allows it (CORS);
 * otherwise, only whether the server responds is known.
 * The requests are aborted on unsubscription. They do not use HttpClient,
 * whose interceptors add headers that most remote servers refuse (CORS).
 * @param url - the image URL
 * @param requestTimeout - maximum time in milliseconds to wait for each request
 * @returns an observable emitting the cause, or undefined if it is unknown
 */
export function diagnoseImageUrl(url: string, requestTimeout = REQUEST_TIMEOUT): Observable<ImageUrlCause | undefined> {
  // GET is better supported than HEAD; only the headers are needed
  return fromFetch(url).pipe(
    timeout(requestTimeout),
    map((response): ImageUrlCause | undefined => {
      response.body?.cancel();
      if ([401, 403].includes(response.status)) return 'forbidden';
      if ([404, 410].includes(response.status)) return 'notFound';
      const contentType = response.headers.get('content-type');
      if (response.ok && contentType && !contentType.startsWith('image/')) return 'notImage';
      return undefined;
    }),
    catchError(() =>
      fromFetch(url, { method: 'HEAD', mode: 'no-cors' }).pipe(
        timeout(requestTimeout),
        map((): ImageUrlCause => 'notDisplayable'),
        catchError(() => of<ImageUrlCause>('unreachable')),
      ),
    ),
  );
}

/** Result of the check of an image URL */
type ImageUrlCheck = { url: string; loaded: boolean; cause?: ImageUrlCause };

/**
 * Whether the URL of an object value has to be checked.
 * @param options - the URL key and the conditions to check it
 * @param value - the object value
 */
function conditionsMet(options: ImageUrlValidatorOptions, value: Record<string, unknown>): boolean {
  return Object.entries(options.when ?? {}).every(([key, values]) => values.includes(value[key]));
}

/**
 * Build an async validator checking that an object contains the URL of a displayable image.
 *
 * The URL is checked only once the user has changed it or one of the
 * conditions, so that an unreachable image does not prevent saving a record
 * without changing them. The last checked URL is not checked again when other
 * values of the object change.
 * @param options - the URL key and the conditions to check it
 * @param delay - debounce time in milliseconds
 * @returns the validator expression; the cause of an error is set in the error value given by Formly
 */
export function imageUrlValidator(options: ImageUrlValidatorOptions, delay = 500) {
  const watchedKeys = [options.key, ...Object.keys(options.when ?? {})];
  let lastCheck: ImageUrlCheck | undefined;
  return (control: AbstractControl, _field?: FormlyFieldConfig, error: ImageUrlError = {}): Observable<boolean> => {
    const value = control.value ?? {};
    const url = value[options.key];
    if (lastCheck?.url !== url) {
      lastCheck = undefined;
    }
    const unchanged = watchedKeys.every((key) => control.get(key)?.pristine ?? true);
    if (unchanged || !url || !conditionsMet(options, value)) {
      return of(true);
    }
    const check$: Observable<ImageUrlCheck> =
      lastCheck?.url === url
        ? of(lastCheck)
        : timer(delay).pipe(
            switchMap(() => loadImage(url)),
            switchMap((loaded) =>
              (loaded ? of(undefined) : diagnoseImageUrl(url)).pipe(map((cause) => ({ url, loaded, cause }))),
            ),
            tap((check) => (lastCheck = check)),
          );
    return check$.pipe(
      map((check) => {
        error.cause = check.cause;
        error.host = URL.parse(url)?.host;
        return check.loaded;
      }),
    );
  };
}

/**
 * Remove the imageUrl error of the URL field when its URL no longer has to be checked.
 *
 * Angular does not run the async validators of an object while one of its
 * fields is invalid, so the validator cannot remove this error itself.
 * @param control - the object control
 * @param options - the URL key and the conditions to check it
 */
function clearImageUrlError(control: AbstractControl, options: ImageUrlValidatorOptions): void {
  const urlControl = control.get(options.key);
  if (!urlControl?.hasError('imageUrl') || conditionsMet(options, control.value ?? {})) {
    return;
  }
  const { imageUrl: _imageUrl, ...errors } = urlControl.errors ?? {};
  urlControl.setErrors(Object.keys(errors).length > 0 ? errors : null);
}

/**
 * Add the imageUrl async validator declared in the JSONSchema widget.
 *
 * The validator is set on the object to be run again when any of its values
 * changes, but the error is displayed on the URL field.
 * @param field - FormlyFieldConfig
 */
export function addImageUrlValidator(field: FormlyFieldConfig): void {
  const options: ImageUrlValidatorOptions | undefined = field.props?.validation?.validators?.imageUrl;
  if (!options) {
    return;
  }
  field.asyncValidators = {
    ...field.asyncValidators,
    imageUrl: { expression: imageUrlValidator(options), errorPath: options.key },
  };
  const onInit = field.hooks?.onInit;
  field.hooks = {
    ...field.hooks,
    onInit: (f: FormlyFieldConfig) => {
      const initialized = onInit?.(f);
      const control = f.formControl as AbstractControl;
      const clear$ = control.valueChanges.pipe(tap(() => clearImageUrlError(control, options)));
      return isObservable(initialized) ? merge(initialized, clear$) : clear$;
    },
  };
}

/**
 * Register the imageUrl Formly extension.
 * @param translate - TranslateService
 * @returns Formly configuration
 */
export function registerImageUrlExtension(translate: TranslateService): ConfigOption {
  return {
    extensions: [{ name: 'imageUrl', extension: { prePopulate: addImageUrlValidator } }],
    validationMessages: [
      {
        name: 'imageUrl',
        message: (error: ImageUrlError) => translate.stream(messages[error?.cause ?? 'default'], { host: error?.host }),
      },
    ],
  };
}
