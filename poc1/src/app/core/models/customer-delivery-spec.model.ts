import { FormFieldSchema } from './form-field-schema.model';
import { PackingSpec } from './packing-spec.model';

/**
 * 得意先納入仕様データモデル（梱包仕様の派生クラス）
 */
export class CustomerDeliverySpec extends PackingSpec {
  /** 入力制約定義（基底クラスの制約を継承・拡張） */
  static override readonly CONSTRAINTS = {
    ...PackingSpec.CONSTRAINTS,
    customerPartNumber: {
      maxLength: 30,
    },
    vehicleModel: {
      maxLength: 5,
    },
  } as const;

  /** フォーム動的生成用フィールド定義（固有項目） */
  static readonly SPECIFIC_FORM_FIELDS: readonly FormFieldSchema[] = [
    {
      name: 'customerPartNumber',
      label: '得意先品番',
      hint: '文字列30桁',
      type: 'text',
      wide: true,
      maxLength: CustomerDeliverySpec.CONSTRAINTS.customerPartNumber.maxLength,
      placeholder: '得意先品番を入力',
      defaultValue: '',
    },
    {
      name: 'vehicleModel',
      label: '搭載車種',
      hint: '文字列5桁',
      type: 'text',
      maxLength: CustomerDeliverySpec.CONSTRAINTS.vehicleModel.maxLength,
      placeholder: '例: V1234',
      defaultValue: '',
    },
  ];

  /** 得意先品番（文字列30桁） */
  customerPartNumber = '';

  /** 搭載車種（文字列5桁） */
  vehicleModel = '';

  constructor(init?: Partial<CustomerDeliverySpec>) {
    super(init);
    if (init) {
      Object.assign(this, init);
    }
  }
}
