/**
 * 出荷元データモデル（派生不可）
 */
export class ShipFrom {
  /** 入力制約定義 */
  static readonly CONSTRAINTS = {
    code: {
      maxLength: 5,
    },
  } as const;

  /** 出荷元コード（文字列5桁） */
  code: string;

  private constructor(code = '') {
    this.code = code;
  }

  static create(code = ''): ShipFrom {
    return new ShipFrom(code);
  }
}
