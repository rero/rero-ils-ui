// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { FormControl, FormGroup } from '@angular/forms';
import { FormlyFieldConfig } from '@ngx-formly/core';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom, Observable, of, Subscription } from 'rxjs';

import {
  addImageUrlValidator,
  diagnoseImageUrl,
  ImageUrlError,
  imageUrlValidator,
  ImageUrlValidatorOptions,
  loadImage,
  registerImageUrlExtension,
} from './image-url.extension';

/** Image loading only the URLs ending with .jpg, and never answering for the URLs ending with /slow */
class FakeImage {
  static loaded: string[] = [];
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  naturalWidth = 0;

  set src(url: string) {
    FakeImage.loaded.push(url);
    if (url.endsWith('/slow')) {
      return;
    }
    if (url.endsWith('.jpg')) {
      this.naturalWidth = 100;
      this.onload?.();
    } else {
      this.onerror?.();
    }
  }
}

/**
 * Stub fetch with the responses readable with CORS and without CORS.
 * A null response means that the request fails; 'never' that the server never answers.
 */
const stubFetch = (cors: Response | null | 'never', noCors: Response | null | 'never' = new Response()) => {
  const fetch = vi.fn((_url: string, init?: RequestInit) => {
    const response = init?.mode === 'no-cors' ? noCors : cors;
    if (response === 'never') {
      return new Promise<Response>((_resolve, reject) =>
        init?.signal?.addEventListener('abort', () => reject(init.signal?.reason)),
      );
    }
    return response ? Promise.resolve(response) : Promise.reject(new TypeError('Failed to fetch'));
  });
  vi.stubGlobal('fetch', fetch);
  return fetch;
};

describe('loadImage', () => {
  beforeEach(() => {
    vi.stubGlobal('Image', FakeImage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should not wait for an image longer than the timeout', async () => {
    expect(await firstValueFrom(loadImage('https://example.com/slow', 10))).toBe(false);
  });
});

describe('diagnoseImageUrl', () => {
  const url = 'https://example.com/cover';
  const response = (status: number, contentType = 'image/jpeg') =>
    new Response(null, { status, headers: { 'content-type': contentType } });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should detect a forbidden image with a GET request', async () => {
    const fetch = stubFetch(response(403));
    expect(await firstValueFrom(diagnoseImageUrl(url))).toBe('forbidden');
    expect(fetch.mock.calls[0][1]?.method).toBeUndefined();
  });

  it('should detect a missing image', async () => {
    stubFetch(response(404));
    expect(await firstValueFrom(diagnoseImageUrl(url))).toBe('notFound');
  });

  it('should detect an address which is not an image', async () => {
    stubFetch(response(200, 'text/html'));
    expect(await firstValueFrom(diagnoseImageUrl(url))).toBe('notImage');
  });

  it('should not know the cause of other responses', async () => {
    stubFetch(response(200));
    expect(await firstValueFrom(diagnoseImageUrl(url))).toBeUndefined();
  });

  it('should not know the cause without content type', async () => {
    stubFetch(new Response(null, { status: 200 }));
    expect(await firstValueFrom(diagnoseImageUrl(url))).toBeUndefined();
  });

  it('should detect a server which responds without allowing to read the response', async () => {
    stubFetch(null);
    expect(await firstValueFrom(diagnoseImageUrl(url))).toBe('notDisplayable');
  });

  it('should detect an unreachable server', async () => {
    stubFetch(null, null);
    expect(await firstValueFrom(diagnoseImageUrl(url))).toBe('unreachable');
  });

  it('should consider a server which does not answer in time as unreachable', async () => {
    stubFetch('never', 'never');
    expect(await firstValueFrom(diagnoseImageUrl(url, 10))).toBe('unreachable');
  });

  it('should abort the request on unsubscription', () => {
    const fetch = stubFetch('never');
    diagnoseImageUrl(url).subscribe().unsubscribe();
    expect(fetch.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });
});

const options: ImageUrlValidatorOptions = { key: 'url', when: { content: ['coverImage'] } };

/** Build an object control whose given fields have been changed by the user */
const objectControl = (value: Record<string, string>, changed = ['url']): FormGroup => {
  const control = new FormGroup(
    Object.fromEntries(Object.entries(value).map(([key, fieldValue]) => [key, new FormControl(fieldValue)])),
  );
  changed.forEach((key) => control.get(key)?.markAsDirty());
  return control;
};

describe('imageUrlValidator', () => {
  const brokenUrl = 'https://example.com/';
  let validator: ReturnType<typeof imageUrlValidator>;
  let fetch: ReturnType<typeof stubFetch>;

  const validate = (control: FormGroup, error: ImageUrlError = {}): Promise<boolean> =>
    firstValueFrom(validator(control, undefined, error));

  beforeEach(() => {
    validator = imageUrlValidator(options, 0);
    FakeImage.loaded = [];
    vi.stubGlobal('Image', FakeImage);
    fetch = stubFetch(new Response(null, { status: 403 }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should be valid when the image can be loaded', async () => {
    expect(await validate(objectControl({ url: 'https://example.com/cover.jpg', content: 'coverImage' }))).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('should be invalid with the cause when the image cannot be loaded', async () => {
    const error: ImageUrlError = {};
    expect(await validate(objectControl({ url: brokenUrl, content: 'coverImage' }), error)).toBe(false);
    expect(error).toEqual({ cause: 'forbidden', host: 'example.com' });
  });

  it('should not check again the last checked URL', async () => {
    await validate(objectControl({ url: brokenUrl, content: 'coverImage' }));
    const error: ImageUrlError = {};
    const control = objectControl({ url: brokenUrl, content: 'coverImage', publicNote: 'note' });
    expect(await validate(control, error)).toBe(false);
    expect(error.cause).toBe('forbidden');
    expect(FakeImage.loaded).toEqual([brokenUrl]);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('should check again a URL entered again', async () => {
    await validate(objectControl({ url: brokenUrl, content: 'coverImage' }));
    await validate(objectControl({ url: '', content: 'coverImage' }));
    await validate(objectControl({ url: brokenUrl, content: 'coverImage' }));
    expect(FakeImage.loaded).toEqual([brokenUrl, brokenUrl]);
  });

  it('should not check the URL when the conditions are not met', async () => {
    expect(await validate(objectControl({ url: brokenUrl, content: 'fullText' }))).toBe(true);
    expect(await validate(objectControl({ content: 'coverImage' }))).toBe(true);
    expect(FakeImage.loaded).toEqual([]);
  });

  it('should not check a URL whose fields have not been changed', async () => {
    expect(await validate(objectControl({ url: brokenUrl, content: 'coverImage' }, []))).toBe(true);
    const control = objectControl({ url: brokenUrl, content: 'coverImage', publicNote: 'note' }, ['publicNote']);
    expect(await validate(control)).toBe(true);
    expect(FakeImage.loaded).toEqual([]);
  });

  it('should check an unchanged URL which becomes a cover', async () => {
    expect(await validate(objectControl({ url: brokenUrl, content: 'coverImage' }, ['content']))).toBe(false);
  });
});

describe('addImageUrlValidator', () => {
  it('should add the validator with the error on the URL field', () => {
    const field: FormlyFieldConfig = {
      asyncValidators: { other: { expression: () => true } },
      props: { validation: { validators: { imageUrl: { key: 'url' } } } },
    };
    addImageUrlValidator(field);
    expect(Object.keys(field.asyncValidators ?? {})).toEqual(['other', 'imageUrl']);
    expect(field.asyncValidators?.['imageUrl'].errorPath).toBe('url');
  });

  it('should do nothing without the validator configuration', () => {
    const field: FormlyFieldConfig = { props: {} };
    addImageUrlValidator(field);
    expect(field.asyncValidators).toBeUndefined();
  });

  describe('URL error removal', () => {
    let control: FormGroup;
    let subscription: Subscription;

    beforeEach(() => {
      const field: FormlyFieldConfig = { props: { validation: { validators: { imageUrl: options } } } };
      addImageUrlValidator(field);
      control = objectControl({ url: 'https://example.com/', content: 'coverImage' });
      control.get('url')?.setErrors({ imageUrl: {}, pattern: true });
      const onInit = field.hooks?.onInit as (field: FormlyFieldConfig) => Observable<unknown>;
      subscription = onInit({ ...field, formControl: control }).subscribe();
    });

    afterEach(() => {
      subscription.unsubscribe();
    });

    it('should remove the URL error when the conditions are no longer met', () => {
      control.get('content')?.setValue('fullText');
      expect(control.get('url')?.errors).toEqual({ pattern: true });
    });

    it('should keep the URL error while the conditions are met', () => {
      control.addControl('publicNote', new FormControl('note'));
      expect(control.get('url')?.hasError('imageUrl')).toBe(true);
    });
  });
});

describe('registerImageUrlExtension', () => {
  const translate = {
    stream: (key: string, params: { host?: string }) => of(key.replace('{{host}}', params.host ?? '')),
  } as unknown as TranslateService;
  const message = (error: ImageUrlError) => {
    const config = registerImageUrlExtension(translate).validationMessages?.[0];
    return firstValueFrom((config?.message as (error: ImageUrlError) => Observable<string>)(error));
  };

  it('should give the message of the cause with the server name', async () => {
    expect(await message({ cause: 'unreachable', host: 'example.com' })).toBe(
      'The server example.com cannot be reached. Check the address or try again later.',
    );
  });

  it('should give the default message when the cause is unknown', async () => {
    expect(await message({})).toBe(
      'This image cannot be displayed. Check the address or use an image from another source.',
    );
  });
});
