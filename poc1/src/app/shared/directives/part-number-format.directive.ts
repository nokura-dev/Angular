import { Directive, ElementRef, HostListener, forwardRef, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * 品番入力欄用ディレクティブ
 * 表示は5桁ごとにハイフン区切り（XXXXX-XXXXX-XXXXX）にし、
 * FormControl にはハイフンを除いた英数字15桁を保持する。
 */
@Directive({
  selector: 'input[appPartNumberFormat]',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PartNumberFormatDirective),
      multi: true,
    },
  ],
})
export class PartNumberFormatDirective implements ControlValueAccessor {
  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef);

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | null): void {
    const clean = this.sanitize(value ?? '');
    this.el.nativeElement.value = this.format(clean);
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.el.nativeElement.disabled = isDisabled;
  }

  @HostListener('input', ['$event.target.value'])
  onInput(rawValue: string): void {
    const clean = this.sanitize(rawValue);
    this.el.nativeElement.value = this.format(clean);
    this.onChange(clean);
  }

  @HostListener('blur')
  onBlur(): void {
    this.onTouched();
  }

  private sanitize(value: string): string {
    return value.replace(/[^A-Za-z0-9]/g, '').slice(0, 15);
  }

  private format(clean: string): string {
    return clean.replace(/(.{5})(?=.)/g, '$1-');
  }
}
