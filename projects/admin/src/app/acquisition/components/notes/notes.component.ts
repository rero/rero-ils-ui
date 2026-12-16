import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Nl2brPipe } from '@rero/ng-core';

@Component({
  selector: 'admin-notes',
  templateUrl: './notes.component.html',
  imports: [TranslocoPipe, Nl2brPipe],
})
export class NotesComponent {
  notes = input<{ type: any; content: any }[]>();
}
