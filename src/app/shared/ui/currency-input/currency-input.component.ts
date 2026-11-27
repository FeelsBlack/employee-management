import { Component, ElementRef, forwardRef, input, signal, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { formatCurrencyDisplay, parsePastedCurrency } from '@core/utils/format-currency';

@Component({
  selector: 'app-currency-input',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CurrencyInputComponent),
      multi: true,
    },
  ],
  templateUrl: './currency-input.component.html',
  styleUrl: './currency-input.component.scss',
})
export class CurrencyInputComponent implements ControlValueAccessor {
  private readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('textInput');

  readonly controlId = input<string>('currency-input');
  readonly placeholder = input<string>('1.000.000,00');
  readonly invalid = input<boolean>(false);
  readonly describedBy = input<string>('');

  readonly displayValue = signal('');
  readonly isDisabled = signal(false);

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | null): void {
    const raw = value ?? '';
    this.displayValue.set(formatCurrencyDisplay(raw));
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.isDisabled.set(disabled);
  }

  onInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const raw = inputEl.value;
    const cursorPos = inputEl.selectionStart ?? raw.length;

    // Keep invalid non-numeric typing visible so form validation reports a clear error
    if (raw.trim() !== '' && !/^[\d.,]+$/.test(raw)) {
      this.displayValue.set(raw);
      this.onChange(raw);
      return;
    }

    const tokenCountBeforeCursor = raw.slice(0, cursorPos).replace(/[^0-9,]/g, '').length;
    const { formatted, canonical } = this.formatLiveTyping(raw);

    this.displayValue.set(formatted);
    inputEl.value = formatted;
    this.restoreCursorPosition(inputEl, formatted, tokenCountBeforeCursor);
    this.onChange(canonical);
  }

  onPaste(event: ClipboardEvent): void {
    const pastedText = event.clipboardData?.getData('text') ?? '';
    if (!pastedText) {
      return;
    }

    event.preventDefault();
    const parsed = parsePastedCurrency(pastedText);

    if (parsed === null) {
      const cleanedRaw = pastedText.trim();
      this.displayValue.set(cleanedRaw);
      const inputEl = this.inputRef()?.nativeElement;
      if (inputEl) {
        inputEl.value = cleanedRaw;
      }
      this.onChange(cleanedRaw);
      this.onTouched();
      return;
    }

    const formatted = formatCurrencyDisplay(parsed);
    this.displayValue.set(formatted);
    const inputEl = this.inputRef()?.nativeElement;
    if (inputEl) {
      inputEl.value = formatted;
    }
    this.onChange(parsed);
    this.onTouched();
  }

  onBlur(): void {
    const current = this.displayValue();
    if (current.endsWith(',')) {
      const trimmed = current.slice(0, -1);
      this.displayValue.set(trimmed);
      const inputEl = this.inputRef()?.nativeElement;
      if (inputEl) {
        inputEl.value = trimmed;
      }
    }
    this.onTouched();
  }

  private formatLiveTyping(raw: string): { formatted: string; canonical: string } {
    if (!raw) {
      return { formatted: '', canonical: '' };
    }

    const commaIndex = raw.indexOf(',');
    const hasComma = commaIndex !== -1;

    const intDigitsRaw = (hasComma ? raw.slice(0, commaIndex) : raw).replace(/\D/g, '');
    const decDigitsRaw = hasComma
      ? raw
          .slice(commaIndex + 1)
          .replace(/\D/g, '')
          .slice(0, 2)
      : '';

    if (!intDigitsRaw && !hasComma) {
      return { formatted: '', canonical: '' };
    }

    const cleanWhole = intDigitsRaw ? intDigitsRaw.replace(/^0+(?=\d)/, '') : '0';
    const formattedWhole = cleanWhole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    const formatted = hasComma ? `${formattedWhole},${decDigitsRaw}` : formattedWhole;
    const canonical = decDigitsRaw ? `${cleanWhole}.${decDigitsRaw}` : cleanWhole;

    return { formatted, canonical };
  }

  private restoreCursorPosition(
    inputEl: HTMLInputElement,
    formatted: string,
    targetTokenCount: number,
  ): void {
    let seenTokens = 0;
    let nextPos = formatted.length;

    if (targetTokenCount === 0) {
      nextPos = 0;
    } else {
      for (let i = 0; i < formatted.length; i++) {
        if (/[0-9,]/.test(formatted[i])) {
          seenTokens++;
          if (seenTokens === targetTokenCount) {
            nextPos = i + 1;
            break;
          }
        }
      }
    }

    queueMicrotask(() => {
      try {
        inputEl.setSelectionRange(nextPos, nextPos);
      } catch {
        // Ignore selection errors if element lost focus
      }
    });
  }
}
