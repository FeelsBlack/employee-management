import { TestBed } from '@angular/core/testing';
import { DatetimePickerComponent } from './datetime-picker.component';

describe('DatetimePickerComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DatetimePickerComponent],
    }).compileComponents();
  });

  it('formats written YYYY-MM-DDTHH:mm value cleanly on the trigger', () => {
    const fixture = TestBed.createComponent(DatetimePickerComponent);
    fixture.componentInstance.writeValue('1991-11-03T11:30');
    fixture.detectChanges();

    expect(fixture.componentInstance.displayValue()).toBe('03 Nov 1991, 11:30');
    expect(fixture.nativeElement.textContent).toContain('03 Nov 1991, 11:30');
  });

  it('disables future days beyond the max date constraint', () => {
    const fixture = TestBed.createComponent(DatetimePickerComponent);
    fixture.componentRef.setInput('max', '2026-11-15T12:00');
    fixture.componentInstance.writeValue('2026-11-10T09:00');
    fixture.componentInstance.openPopover();
    fixture.detectChanges();

    const days = fixture.componentInstance.calendarDays();
    const nov20 = days.find((d) => d.inCurrentMonth && d.dayNumber === 20);
    const nov10 = days.find((d) => d.inCurrentMonth && d.dayNumber === 10);

    expect(nov20?.disabled).toBeTrue();
    expect(nov10?.disabled).toBeFalse();
  });

  it('emits updated datetime string when selecting a day and stepping time', () => {
    const fixture = TestBed.createComponent(DatetimePickerComponent);
    const emitted: string[] = [];
    fixture.componentInstance.registerOnChange((val) => emitted.push(val));
    fixture.componentInstance.writeValue('2026-11-03T11:30');
    fixture.componentInstance.openPopover();
    fixture.detectChanges();

    const day5 = fixture.componentInstance
      .calendarDays()
      .find((d) => d.inCurrentMonth && d.dayNumber === 5);
    expect(day5).toBeDefined();
    if (day5) {
      fixture.componentInstance.selectDay(day5);
    }

    fixture.componentInstance.stepHour(1);

    expect(emitted.at(-1)).toBe('2026-11-05T12:30');
  });
});
