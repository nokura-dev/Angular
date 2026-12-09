import { Component, EventEmitter, OnInit, Output, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ProjectNumberService } from '../../../core/services/project-number.service';
import { PartNumberFormatDirective } from '../../directives/part-number-format.directive';

export type SpecTabType = 'customer' | 'procurement';

export interface LocationCode {
  code: string;
}

export interface PackingSpecBase {
  projectNo: number | null;
  partNumber: string;
  partName: string;
  shipFrom: LocationCode;
  shipTo: LocationCode;
  capacity: number | null;
}

export interface CustomerDeliverySpec extends PackingSpecBase {
  customerPartNumber: string;
  vehicleModel: string;
}

export interface ProcurementSpec extends PackingSpecBase {
  isReturnableBoxRented: boolean;
  rentalFeeJpy: number | null;
}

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

  readonly packingConstraints = {
    projectNo: { digits: 6, min: 0, max: 999999 },
    partNumber: { maxLength: 15, pattern: /^[A-Za-z0-9]{1,15}$/ },
    partName: { maxLength: 30 },
    capacity: { min: 1, max: 999 },
  } as const;

  readonly shipFromConstraints = { code: { maxLength: 5 } } as const;
  readonly shipToConstraints = { code: { maxLength: 5 } } as const;
  readonly customerConstraints = {
    customerPartNumber: { maxLength: 30 },
    vehicleModel: { maxLength: 5 },
  } as const;
  readonly procurementConstraints = {
    rentalFeeJpy: { min: 0 },
  } as const;

  readonly form = this.fb.group({
    // 共通項目
    projectNo: [
      null as number | null,
      [
        Validators.required,
        Validators.min(this.packingConstraints.projectNo.min),
        Validators.max(this.packingConstraints.projectNo.max),
        (control: AbstractControl): ValidationErrors | null => {
          const val = control.value;
          if (val === null || val === undefined || String(val).trim() === '') {
            return { required: true };
          }
          return this.projectNumberService.has(val) ? null : { invalidProjectNo: true };
        },
      ],
    ],
    partNumber: [
      '',
      [
        Validators.required,
        Validators.maxLength(this.packingConstraints.partNumber.maxLength),
        Validators.pattern(this.packingConstraints.partNumber.pattern),
      ],
    ],
    partName: [
      '',
      [
        Validators.required,
        Validators.maxLength(this.packingConstraints.partName.maxLength),
      ],
    ],
    shipFromCode: [
      '',
      [
        Validators.required,
        Validators.maxLength(this.shipFromConstraints.code.maxLength),
      ],
    ],
    shipToCode: [
      '',
      [
        Validators.required,
        Validators.maxLength(this.shipToConstraints.code.maxLength),
      ],
    ],
    capacity: [
      null as number | null,
      [
        Validators.required,
        Validators.min(this.packingConstraints.capacity.min),
        Validators.max(this.packingConstraints.capacity.max),
      ],
    ],

    // 得意先納入仕様
    customerPartNumber: [
      '',
      [Validators.maxLength(this.customerConstraints.customerPartNumber.maxLength)],
    ],
    vehicleModel: [
      '',
      [Validators.maxLength(this.customerConstraints.vehicleModel.maxLength)],
    ],

    // 調達仕様
    isReturnableBoxRented: [false],
    rentalFeeJpy: [
      null as number | null,
      [Validators.min(this.procurementConstraints.rentalFeeJpy.min)],
    ],
  });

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
    const baseData: PackingSpecBase = {
      projectNo: v.projectNo,
      partNumber: v.partNumber ?? '',
      partName: v.partName ?? '',
      shipFrom: { code: v.shipFromCode ?? '' },
      shipTo: { code: v.shipToCode ?? '' },
      capacity: v.capacity,
    };

    if (this.activeTab() === 'customer') {
      this.submitted.emit({
        ...baseData,
        customerPartNumber: v.customerPartNumber ?? '',
        vehicleModel: v.vehicleModel ?? '',
      });
    } else {
      this.submitted.emit({
        ...baseData,
        isReturnableBoxRented: v.isReturnableBoxRented ?? false,
        rentalFeeJpy: v.rentalFeeJpy,
      });
    }
  }

  onReset(): void {
    this.form.reset({
      isReturnableBoxRented: false,
    });
  }
}
