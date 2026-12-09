import { FormFieldSchema } from './form-field-schema.model';
import { PackingSpec } from './packing-spec.model';

/**
 * 調達仕様データモデル（梱包仕様の派生クラス）
 */
export class ProcurementSpec extends PackingSpec {
  /** 入力制約定義（基底クラスの制約を継承） */
  static override readonly CONSTRAINTS = {
    ...PackingSpec.CONSTRAINTS,
    rentalFeeJpy: {
      min: 0,
    },
  } as const;

  /** フォーム動的生成用フィールド定義（固有項目） */
  static readonly SPECIFIC_FORM_FIELDS: readonly FormFieldSchema[] = [
    {
      name: 'isReturnableBoxRented',
      label: '通箱賃貸',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'rentalFeeJpy',
      label: '賃料',
      hint: '日本円',
      type: 'number',
      min: ProcurementSpec.CONSTRAINTS.rentalFeeJpy.min,
      placeholder: '例: 500',
      defaultValue: null,
    },
  ];

  /** 通箱賃貸（boolean） */
  isReturnableBoxRented = false;

  /** 賃料（日本円） */
  rentalFeeJpy: number | null = null;

  constructor(init?: Partial<ProcurementSpec>) {
    super(init);
    if (init) {
      Object.assign(this, init);
    }
  }
}
