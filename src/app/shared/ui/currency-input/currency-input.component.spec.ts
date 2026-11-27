import { TestBed } from '@angular/core/testing';
import { CurrencyInputComponent } from './currency-input.component';

describe('CurrencyInputComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CurrencyInputComponent],
    }).compileComponents();
  });

  it('formats written numeric values to Indonesian dot/comma display', () => {
    const fixture = TestBed.createComponent(CurrencyInputComponent);
    fixture.componentInstance.writeValue('11800000.75');
    fixture.detectChanges();

    expect(fixture.componentInstance.displayValue()).toBe('11.800.000,75');
  });

  it('formats pasted Rp. strings automatically and emits canonical numeric string', () => {
    const fixture = TestBed.createComponent(CurrencyInputComponent);
    const emitted: string[] = [];
    fixture.componentInstance.registerOnChange((val) => emitted.push(val));
    fixture.detectChanges();

    const dataTransfer = new DataTransfer();
    dataTransfer.setData('text', 'Rp. 1.000.000,75');
    const pasteEvent = new ClipboardEvent('paste', { clipboardData: dataTransfer });

    fixture.componentInstance.onPaste(pasteEvent);

    expect(fixture.componentInstance.displayValue()).toBe('1.000.000,75');
    expect(emitted.at(-1)).toBe('1000000.75');
  });

  it('keeps invalid non-numeric pasted text so validator can flag it', () => {
    const fixture = TestBed.createComponent(CurrencyInputComponent);
    const emitted: string[] = [];
    fixture.componentInstance.registerOnChange((val) => emitted.push(val));
    fixture.detectChanges();

    const dataTransfer = new DataTransfer();
    dataTransfer.setData('text', '10juta');
    const pasteEvent = new ClipboardEvent('paste', { clipboardData: dataTransfer });

    fixture.componentInstance.onPaste(pasteEvent);

    expect(fixture.componentInstance.displayValue()).toBe('10juta');
    expect(emitted.at(-1)).toBe('10juta');
  });
});
