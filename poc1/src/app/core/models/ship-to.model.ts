/**
 * 納入先データモデル（派生不可）
 */
export class ShipTo {
  /** 入力制約定義 */
  static readonly CONSTRAINTS = {
    code: {
      maxLength: 5,
    },
  } as const;

  /** 納入先コード（文字列5桁） */
  code: string;

  private constructor(code = '') {
    this.code = code;
  }

  static create(code = ''): ShipTo {
    return new ShipTo(code);
  }
}
