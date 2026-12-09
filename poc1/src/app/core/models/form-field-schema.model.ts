export type FormFieldType = 'text' | 'number' | 'checkbox';

/**
 * データモデルからフォームを動的生成するためのフィールド定義
 */
export interface FormFieldSchema {
  name: string;
  label: string;
  hint?: string;
  type: FormFieldType;
  required?: boolean;
  wide?: boolean;
  singleRow?: boolean;
  placeholder?: string;
  min?: number;
  max?: number;
  maxLength?: number;
  pattern?: RegExp;
  defaultValue?: string | number | boolean | null;
}
