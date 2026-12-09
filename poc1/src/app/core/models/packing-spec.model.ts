import { FormFieldSchema } from './form-field-schema.model';
import { ShipFrom } from './ship-from.model';
import { ShipTo } from './ship-to.model';

/**
 * 梱包仕様データモデルの基底クラス
 */
export class PackingSpec {
  /** 入力制約定義 */
  static readonly CONSTRAINTS = {
    projectNo: {
      digits: 6,
      min: 0,
      max: 999999,
    },
    partNumber: {
      maxLength: 15,
      pattern: /^[A-Za-z0-9]{1,15}$/,
    },
    partName: {
      maxLength: 30,
    },
    capacity: {
      min: 1,
      max: 999,
    },
  } as const;

  /** フォーム動的生成用フィールド定義 */
  static readonly FORM_FIELDS: readonly FormFieldSchema[] = [
    {
      name: 'projectNo',
      label: 'プロジェクトNo',
      hint: '数値6桁',
      type: 'number',
      required: true,
      singleRow: true,
      min: PackingSpec.CONSTRAINTS.projectNo.min,
      max: PackingSpec.CONSTRAINTS.projectNo.max,
      placeholder: '例: 123456',
      defaultValue: null,
    },
    {
      name: 'partNumber',
      label: '品番',
      hint: '英数字15桁',
      type: 'text',
      required: true,
      maxLength: PackingSpec.CONSTRAINTS.partNumber.maxLength,
      pattern: PackingSpec.CONSTRAINTS.partNumber.pattern,
      placeholder: '例: ABC1234567890',
      defaultValue: '',
    },
    {
      name: 'partName',
      label: '品名',
      hint: '文字列30桁',
      type: 'text',
      required: true,
      wide: true,
      maxLength: PackingSpec.CONSTRAINTS.partName.maxLength,
      placeholder: '品名を入力',
      defaultValue: '',
    },
    {
      name: 'shipFromCode',
      label: '出荷元',
      hint: '文字列5桁',
      type: 'text',
      required: true,
      maxLength: ShipFrom.CONSTRAINTS.code.maxLength,
      placeholder: '例: A0001',
      defaultValue: '',
    },
    {
      name: 'shipToCode',
      label: '納入先',
      hint: '文字列5桁',
      type: 'text',
      required: true,
      maxLength: ShipTo.CONSTRAINTS.code.maxLength,
      placeholder: '例: B0002',
      defaultValue: '',
    },
    {
      name: 'capacity',
      label: '収容数',
      hint: '1〜999',
      type: 'number',
      required: true,
      min: PackingSpec.CONSTRAINTS.capacity.min,
      max: PackingSpec.CONSTRAINTS.capacity.max,
      placeholder: '例: 20',
      defaultValue: null,
    },
  ];

  /** プロジェクトNo（数値6桁） */
  projectNo: number | null = null;

  /** 品番（英数字15桁） */
  partNumber = '';

  /** 品名（文字列30桁） */
  partName = '';

  /** 出荷元 */
  shipFrom: ShipFrom = ShipFrom.create();

  /** 納入先 */
  shipTo: ShipTo = ShipTo.create();

  /** 収容数（数値1〜999） */
  capacity: number | null = null;

  constructor(init?: Partial<PackingSpec>) {
    if (init) {
      Object.assign(this, init);
    }
  }
}
