import { Component, computed, input, output } from '@angular/core';
import { LucideChevronLeft, LucideChevronRight } from '@lucide/angular';
import { PAGE_SIZE_OPTIONS } from '@features/employees/domain/employee.model';
import {
  SearchableSelectComponent,
  SelectOption,
} from '@shared/ui/searchable-select/searchable-select.component';

@Component({
  selector: 'app-pagination',
  imports: [SearchableSelectComponent, LucideChevronLeft, LucideChevronRight],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss',
})
export class PaginationComponent {
  readonly currentPage = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly totalItems = input.required<number>();
  readonly startIndex = input.required<number>();
  readonly endIndex = input.required<number>();
  readonly pageSize = input.required<number>();

  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();

  readonly String = String;

  readonly pageSizeOptions: readonly SelectOption[] = PAGE_SIZE_OPTIONS.map((size) => ({
    label: String(size),
    value: String(size),
  }));

  readonly visiblePages = computed<Array<number | 'ellipsis'>>(() => {
    const total = this.totalPages();
    const current = this.currentPage();

    if (total <= 7) {
      return Array.from({ length: total }, (_, idx) => idx + 1);
    }

    const pages: Array<number | 'ellipsis'> = [1];
    const windowStart = Math.max(2, current - 1);
    const windowEnd = Math.min(total - 1, current + 1);

    if (windowStart > 2) {
      pages.push('ellipsis');
    }

    for (let p = windowStart; p <= windowEnd; p++) {
      pages.push(p);
    }

    if (windowEnd < total - 1) {
      pages.push('ellipsis');
    }

    pages.push(total);
    return pages;
  });

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.currentPage()) {
      return;
    }
    this.pageChange.emit(page);
  }

  onPageSizeSelect(rawSize: string): void {
    const nextSize = Number(rawSize);
    if (PAGE_SIZE_OPTIONS.includes(nextSize)) {
      this.pageSizeChange.emit(nextSize);
    }
  }
}
