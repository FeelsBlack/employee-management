import {
  Component,
  ElementRef,
  HostListener,
  computed,
  forwardRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  LucideCalendar,
  LucideChevronDown,
  LucideChevronLeft,
  LucideChevronRight,
  LucideClock,
  LucideMinus,
  LucidePlus,
  LucideX,
} from '@lucide/angular';

interface CalendarDayCell {
  date: Date;
  dayNumber: number;
  inCurrentMonth: boolean;
  isSelected: boolean;
  isToday: boolean;
  disabled: boolean;
}

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const MONTHS_FULL = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

function parseLocalDateTime(raw: string): Date | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  // Parse "YYYY-MM-DDTHH:mm" strictly in local time so dates never shift by timezone
  const localMatch = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(trimmed);
  if (localMatch) {
    const year = Number(localMatch[1]);
    const month = Number(localMatch[2]) - 1;
    const day = Number(localMatch[3]);
    const hour = Number(localMatch[4]);
    const minute = Number(localMatch[5]);
    const parsed = new Date(year, month, day, hour, minute, 0, 0);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const fallback = new Date(trimmed);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

@Component({
  selector: 'app-datetime-picker',
  imports: [
    LucideCalendar,
    LucideChevronDown,
    LucideChevronLeft,
    LucideChevronRight,
    LucideClock,
    LucideMinus,
    LucidePlus,
    LucideX,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DatetimePickerComponent),
      multi: true,
    },
  ],
  templateUrl: './datetime-picker.component.html',
  styleUrl: './datetime-picker.component.scss',
})
export class DatetimePickerComponent implements ControlValueAccessor {
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly triggerRef = viewChild<ElementRef<HTMLButtonElement>>('triggerButton');

  readonly controlId = input<string>('datetime-picker');
  readonly placeholder = input<string>('Pilih tanggal & waktu');
  readonly max = input<string>('');
  readonly invalid = input<boolean>(false);
  readonly describedBy = input<string>('');
  readonly allowClear = input<boolean>(false);

  readonly weekdays = WEEKDAYS;
  readonly monthsShort = MONTHS_SHORT;

  readonly isOpen = signal(false);
  readonly isDisabled = signal(false);
  readonly viewMode = signal<'days' | 'months' | 'years'>('days');

  readonly selectedDate = signal<Date | null>(null);
  readonly viewYear = signal(new Date().getFullYear());
  readonly viewMonth = signal(new Date().getMonth());
  readonly yearRangeStart = signal(Math.floor(new Date().getFullYear() / 12) * 12);

  readonly hour = signal(9);
  readonly minute = signal(0);

  readonly maxDate = computed<Date | null>(() => {
    const rawMax = this.max();
    return rawMax ? parseLocalDateTime(rawMax) : null;
  });

  readonly displayValue = computed(() => {
    const date = this.selectedDate();
    if (!date) {
      return '';
    }
    const day = padTwo(date.getDate());
    const month = MONTHS_SHORT[date.getMonth()] ?? '';
    const year = date.getFullYear();
    const hh = padTwo(date.getHours());
    const mm = padTwo(date.getMinutes());
    return `${day} ${month} ${year}, ${hh}:${mm}`;
  });

  readonly currentMonthLabel = computed(() => MONTHS_FULL[this.viewMonth()] ?? '');

  readonly calendarDays = computed<CalendarDayCell[]>(() => {
    const year = this.viewYear();
    const month = this.viewMonth();
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = firstOfMonth.getDay(); // 0 = Sunday
    const gridStart = new Date(year, month, 1 - startOffset);

    const today = new Date();
    const selected = this.selectedDate();
    const maxLimit = this.maxDate();
    const maxDayEnd = maxLimit
      ? new Date(maxLimit.getFullYear(), maxLimit.getMonth(), maxLimit.getDate(), 23, 59, 59, 999)
      : null;

    const cells: CalendarDayCell[] = [];
    for (let i = 0; i < 42; i++) {
      const cellDate = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + i,
      );
      cells.push({
        date: cellDate,
        dayNumber: cellDate.getDate(),
        inCurrentMonth: cellDate.getMonth() === month,
        isSelected: selected !== null && isSameDay(cellDate, selected),
        isToday: isSameDay(cellDate, today),
        disabled: maxDayEnd !== null && cellDate.getTime() > maxDayEnd.getTime(),
      });
    }
    return cells;
  });

  readonly yearGrid = computed<number[]>(() => {
    const start = this.yearRangeStart();
    return Array.from({ length: 12 }, (_, idx) => start + idx);
  });

  readonly canGoNextMonth = computed(() => {
    const maxLimit = this.maxDate();
    if (!maxLimit) {
      return true;
    }
    return (
      this.viewYear() < maxLimit.getFullYear() ||
      (this.viewYear() === maxLimit.getFullYear() && this.viewMonth() < maxLimit.getMonth())
    );
  });

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | null): void {
    const parsed = value ? parseLocalDateTime(value) : null;
    this.selectedDate.set(parsed);

    if (parsed) {
      this.viewYear.set(parsed.getFullYear());
      this.viewMonth.set(parsed.getMonth());
      this.yearRangeStart.set(Math.floor(parsed.getFullYear() / 12) * 12);
      this.hour.set(parsed.getHours());
      this.minute.set(parsed.getMinutes());
    }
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

  toggleOpen(): void {
    if (this.isDisabled()) {
      return;
    }

    if (this.isOpen()) {
      this.closePopover();
    } else {
      this.openPopover();
    }
  }

  openPopover(): void {
    const anchor = this.selectedDate() ?? this.maxDate() ?? new Date();
    this.viewYear.set(anchor.getFullYear());
    this.viewMonth.set(anchor.getMonth());
    this.yearRangeStart.set(Math.floor(anchor.getFullYear() / 12) * 12);
    this.viewMode.set('days');
    this.isOpen.set(true);
  }

  closePopover(returnFocus = false): void {
    if (!this.isOpen()) {
      return;
    }
    this.isOpen.set(false);
    this.viewMode.set('days');
    this.onTouched();
    if (returnFocus) {
      this.triggerRef()?.nativeElement.focus();
    }
  }

  clearValue(event: MouseEvent): void {
    event.stopPropagation();
    this.selectedDate.set(null);
    this.onChange('');
    this.onTouched();
  }

  prevMonth(): void {
    if (this.viewMonth() === 0) {
      this.viewMonth.set(11);
      this.viewYear.update((y) => y - 1);
    } else {
      this.viewMonth.update((m) => m - 1);
    }
  }

  nextMonth(): void {
    if (!this.canGoNextMonth()) {
      return;
    }
    if (this.viewMonth() === 11) {
      this.viewMonth.set(0);
      this.viewYear.update((y) => y + 1);
    } else {
      this.viewMonth.update((m) => m + 1);
    }
  }

  toggleMonthsView(): void {
    this.viewMode.update((mode) => (mode === 'months' ? 'days' : 'months'));
  }

  toggleYearsView(): void {
    this.yearRangeStart.set(Math.floor(this.viewYear() / 12) * 12);
    this.viewMode.update((mode) => (mode === 'years' ? 'days' : 'years'));
  }

  isMonthDisabled(monthIdx: number): boolean {
    const maxLimit = this.maxDate();
    if (!maxLimit) {
      return false;
    }
    return (
      this.viewYear() > maxLimit.getFullYear() ||
      (this.viewYear() === maxLimit.getFullYear() && monthIdx > maxLimit.getMonth())
    );
  }

  isYearDisabled(year: number): boolean {
    const maxLimit = this.maxDate();
    return maxLimit !== null && year > maxLimit.getFullYear();
  }

  selectMonth(monthIdx: number): void {
    if (this.isMonthDisabled(monthIdx)) {
      return;
    }
    this.viewMonth.set(monthIdx);
    this.viewMode.set('days');
  }

  selectYear(year: number): void {
    if (this.isYearDisabled(year)) {
      return;
    }
    this.viewYear.set(year);
    const maxLimit = this.maxDate();
    if (maxLimit && year === maxLimit.getFullYear() && this.viewMonth() > maxLimit.getMonth()) {
      this.viewMonth.set(maxLimit.getMonth());
    }
    this.viewMode.set('days');
  }

  shiftYearPage(delta: number): void {
    this.yearRangeStart.update((start) => start + delta * 12);
  }

  selectDay(cell: CalendarDayCell): void {
    if (cell.disabled) {
      return;
    }

    const chosen = new Date(
      cell.date.getFullYear(),
      cell.date.getMonth(),
      cell.date.getDate(),
      this.hour(),
      this.minute(),
      0,
      0,
    );

    const clamped = this.clampToMax(chosen);
    this.commitDate(clamped);
    this.viewYear.set(clamped.getFullYear());
    this.viewMonth.set(clamped.getMonth());
  }

  stepHour(delta: number): void {
    const nextHour = (this.hour() + delta + 24) % 24;
    this.hour.set(nextHour);
    this.commitCurrentTime();
  }

  stepMinute(delta: number): void {
    const nextMinute = (this.minute() + delta + 60) % 60;
    this.minute.set(nextMinute);
    this.commitCurrentTime();
  }

  onHourInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value.replace(/\D/g, '');
    if (!raw) {
      return;
    }
    const parsed = Math.min(23, Math.max(0, Number(raw)));
    this.hour.set(parsed);
    this.commitCurrentTime();
  }

  onMinuteInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value.replace(/\D/g, '');
    if (!raw) {
      return;
    }
    const parsed = Math.min(59, Math.max(0, Number(raw)));
    this.minute.set(parsed);
    this.commitCurrentTime();
  }

  applyQuickToday(): void {
    const now = this.clampToMax(new Date());
    this.commitDate(now);
    this.viewYear.set(now.getFullYear());
    this.viewMonth.set(now.getMonth());
    this.viewMode.set('days');
  }

  pad(value: number): string {
    return padTwo(value);
  }

  private commitCurrentTime(): void {
    const baseDate = this.selectedDate() ?? this.clampToMax(new Date());
    const next = new Date(
      baseDate.getFullYear(),
      baseDate.getMonth(),
      baseDate.getDate(),
      this.hour(),
      this.minute(),
      0,
      0,
    );
    this.commitDate(this.clampToMax(next));
  }

  private clampToMax(candidate: Date): Date {
    const maxLimit = this.maxDate();
    if (maxLimit && candidate.getTime() > maxLimit.getTime()) {
      return new Date(maxLimit.getTime());
    }
    return candidate;
  }

  private commitDate(date: Date): void {
    this.selectedDate.set(date);
    this.hour.set(date.getHours());
    this.minute.set(date.getMinutes());

    const formatted = `${date.getFullYear()}-${padTwo(date.getMonth() + 1)}-${padTwo(date.getDate())}T${padTwo(date.getHours())}:${padTwo(date.getMinutes())}`;
    this.onChange(formatted);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isOpen()) {
      this.closePopover(true);
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as Node | null;
    if (this.isOpen() && target && !this.hostRef.nativeElement.contains(target)) {
      this.closePopover();
    }
  }
}
