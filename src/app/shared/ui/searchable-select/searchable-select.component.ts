import {
  Component,
  ElementRef,
  HostListener,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideCheck, LucideChevronDown, LucideSearch, LucideX } from '@lucide/angular';

export interface SelectOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-searchable-select',
  imports: [LucideCheck, LucideChevronDown, LucideSearch, LucideX],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SearchableSelectComponent),
      multi: true,
    },
  ],
  templateUrl: './searchable-select.component.html',
  styleUrl: './searchable-select.component.scss',
})
export class SearchableSelectComponent implements ControlValueAccessor {
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly triggerRef = viewChild<ElementRef<HTMLButtonElement>>('triggerButton');
  private readonly searchInputRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly optionsListRef = viewChild<ElementRef<HTMLUListElement>>('optionsList');

  readonly options = input<readonly (string | SelectOption)[]>([]);
  readonly controlId = input<string>('searchable-select');
  readonly placeholder = input<string>('Pilih opsi');
  readonly searchPlaceholder = input<string>('Cari opsi...');
  readonly emptyText = input<string>('Opsi tidak ditemukan');
  readonly searchable = input<boolean>(true);
  readonly size = input<'md' | 'sm'>('md');
  readonly placement = input<'bottom' | 'top'>('bottom');
  readonly invalid = input<boolean>(false);
  readonly describedBy = input<string>('');
  readonly allowClear = input<boolean>(false);
  readonly clearLabel = input<string>('Semua opsi');
  readonly value = input<string | null>(null);

  readonly valueChange = output<string>();

  readonly isOpen = signal(false);
  readonly isDisabled = signal(false);
  readonly selectedValue = signal('');
  readonly searchKeyword = signal('');
  readonly activeIndex = signal(0);

  readonly normalizedOptions = computed<SelectOption[]>(() =>
    this.options().map((item) => (typeof item === 'string' ? { label: item, value: item } : item)),
  );

  readonly selectedOption = computed(() =>
    this.normalizedOptions().find((opt) => opt.value === this.selectedValue()),
  );

  readonly filteredOptions = computed(() => {
    const all = this.normalizedOptions();
    if (!this.searchable()) {
      return all;
    }

    const keyword = this.searchKeyword().trim().toLowerCase();
    if (!keyword) {
      return all;
    }

    return all.filter((option) => option.label.toLowerCase().includes(keyword));
  });

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    effect(() => {
      const boundValue = this.value();
      if (boundValue !== null) {
        this.selectedValue.set(boundValue);
      }
    });
  }

  writeValue(value: string | null): void {
    this.selectedValue.set(value ?? '');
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

  toggleDropdown(): void {
    if (this.isDisabled()) {
      return;
    }

    if (this.isOpen()) {
      this.closeDropdown();
    } else {
      this.openDropdown();
    }
  }

  openDropdown(): void {
    this.isOpen.set(true);
    this.searchKeyword.set('');
    const currentIdx = this.normalizedOptions().findIndex(
      (opt) => opt.value === this.selectedValue(),
    );
    this.activeIndex.set(currentIdx >= 0 ? currentIdx : 0);

    queueMicrotask(() => {
      if (this.searchable()) {
        this.searchInputRef()?.nativeElement.focus();
      }
      this.scrollActiveOptionIntoView();
    });
  }

  closeDropdown(returnFocus = false): void {
    if (!this.isOpen()) {
      return;
    }
    this.isOpen.set(false);
    this.searchKeyword.set('');
    this.onTouched();
    if (returnFocus) {
      this.triggerRef()?.nativeElement.focus();
    }
  }

  selectOption(value: string): void {
    this.selectedValue.set(value);
    this.onChange(value);
    this.valueChange.emit(value);
    this.closeDropdown(true);
  }

  clearSelection(event: MouseEvent): void {
    event.stopPropagation();
    this.selectedValue.set('');
    this.onChange('');
    this.valueChange.emit('');
    this.closeDropdown();
  }

  clearSearch(): void {
    this.searchKeyword.set('');
    this.activeIndex.set(0);
    this.searchInputRef()?.nativeElement.focus();
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchKeyword.set(value);
    this.activeIndex.set(0);
  }

  onTriggerKeydown(event: KeyboardEvent): void {
    if (!this.isOpen()) {
      if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this.openDropdown();
      }
      return;
    }

    this.onListKeydown(event);
  }

  onListKeydown(event: KeyboardEvent): void {
    const items = this.filteredOptions();
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeDropdown(true);
      return;
    }

    if (items.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.activeIndex.set((this.activeIndex() + 1) % items.length);
      this.scrollActiveOptionIntoView();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex.set((this.activeIndex() - 1 + items.length) % items.length);
      this.scrollActiveOptionIntoView();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const chosen = items[this.activeIndex()];
      if (chosen !== undefined) {
        this.selectOption(chosen.value);
      }
    }
  }

  private scrollActiveOptionIntoView(): void {
    const list = this.optionsListRef()?.nativeElement;
    if (!list) {
      return;
    }
    const target = list.querySelector<HTMLElement>(`[data-option-index="${this.activeIndex()}"]`);
    target?.scrollIntoView({ block: 'nearest' });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as Node | null;
    if (this.isOpen() && target && !this.hostRef.nativeElement.contains(target)) {
      this.closeDropdown();
    }
  }
}
