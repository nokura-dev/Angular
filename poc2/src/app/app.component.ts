import { Component } from '@angular/core';
import { PackingSpecFormComponent } from './shared/components/packing-spec-form/packing-spec-form.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PackingSpecFormComponent],
  template: `<app-packing-spec-form />`,
})
export class AppComponent {}
