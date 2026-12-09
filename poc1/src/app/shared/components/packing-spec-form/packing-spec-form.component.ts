import { Component, EventEmitter, OnInit, Output, computed, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { CustomerDeliverySpec } from '../../../core/models/customer-delivery-spec.model';
import { FormFieldSchema } from '../../../core/models/form-field-schema.model';
import { PackingSpec } from '../../../core/models/packing-spec.model';
import { ProcurementSpec } from '../../../core/models/procurement-spec.model';
import { ShipFrom } from '../../../core/models/ship-from.model';
import { ShipTo } from '../../../core/models/ship-to.model';
import { ProjectNumberService } from '../../../core/services/project-number.service';
import { PartNumberFormatDirective } from '../../directives/part-number-format.directive';

export type SpecTabType = 'customer' | 'procurement';

@Component({
  selector: 'app-packing-spec-form',
  standalone: true,
  imports: [ReactiveFormsModule, PartNumberFormatDirective],
  templateUrl: './packing-spec-form.component.html',
  styleUrl: './packing-spec-form.component.css',
})
export class PackingSpecFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly projectNumberService = inject(ProjectNumberService);

  @Output() readonly submitted = new EventEmitter<CustomerDeliverySpec | ProcurementSpec>();

  readonly activeTab = signal<SpecTabType>('customer');

  readonly commonFields = PackingSpec.FORM_FIELDS;
  readonly tabSchemas: Record<SpecTabType, readonly FormFieldSchema[]> = {
    customer: CustomerDeliverySpec.SPECIFIC_FORM_FIELDS,
    procurement: ProcurementSpec.SPECIFIC_FORM_FIELDS,
  };
  readonly activeTabFields = computed(() => this.tabSchemas[this.activeTab()]);

  readonly form: FormGroup = this.buildForm([
    ...this.commonFields,
    ...this.tabSchemas.customer,
    ...this.tabSchemas.procurement,
  ]);

  ngOnInit(): void {
    this.projectNumberService.load().then(() => {
      this.form.get('projectNo')?.updateValueAndValidity();
    });
  }

  selectTab(tab: SpecTabType): void {
    this.activeTab.set(tab);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const baseData: Partial<PackingSpec> = {
      projectNo: v['projectNo'],
      partNumber: v['partNumber'] ?? '',
      partName: v['partName'] ?? '',
      shipFrom: ShipFrom.create(v['shipFromCode'] ?? ''),
      shipTo: ShipTo.create(v['shipToCode'] ?? ''),
      capacity: v['capacity'],
    };

    if (this.activeTab() === 'customer') {
      this.submitted.emit(
        new CustomerDeliverySpec({
          ...baseData,
          customerPartNumber: v['customerPartNumber'] ?? '',
          vehicleModel: v['vehicleModel'] ?? '',
        }),
      );
    } else {
      this.submitted.emit(
        new ProcurementSpec({
          ...baseData,
          isReturnableBoxRented: v['isReturnableBoxRented'] ?? false,
          rentalFeeJpy: v['rentalFeeJpy'],
        }),
      );
    }
  }

  onReset(): void {
    const defaults: Record<string, unknown> = {};
    for (const field of [
      ...this.commonFields,
      ...this.tabSchemas.customer,
      ...this.tabSchemas.procurement,
    ]) {
      defaults[field.name] = field.defaultValue ?? null;
    }
    this.form.reset(defaults);
  }

  private buildForm(fields: readonly FormFieldSchema[]): FormGroup {
    const controls: Record<string, FormControl> = {};
    for (const field of fields) {
      controls[field.name] = this.fb.control(
        field.defaultValue ?? null,
        this.buildValidators(field),
      );
    }
    return this.fb.group(controls);
  }

  private buildValidators(field: FormFieldSchema): ValidatorFn[] {
    const validators: ValidatorFn[] = [];
    if (field.required) {
      validators.push(Validators.required);
    }
    if (field.min !== undefined) {
      validators.push(Validators.min(field.min));
    }
    if (field.max !== undefined) {
      validators.push(Validators.max(field.max));
    }
    if (field.maxLength !== undefined) {
      validators.push(Validators.maxLength(field.maxLength));
    }
    if (field.pattern) {
      validators.push(Validators.pattern(field.pattern));
    }
    if (field.name === 'projectNo') {
      validators.push((control: AbstractControl): ValidationErrors | null => {
        const val = control.value;
        if (val === null || val === undefined || String(val).trim() === '') {
          return { required: true };
        }
        return this.projectNumberService.has(val) ? null : { invalidProjectNo: true };
      });
    }
    return validators;
  }
}
