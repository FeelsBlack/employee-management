import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  LucideArrowDown,
  LucideArrowUp,
  LucideArrowUpDown,
  LucideEye,
  LucidePencil,
  LucideRotateCcw,
  LucideSearch,
  LucideTrash2,
  LucideUserPlus,
  LucideUsers,
  LucideX,
} from '@lucide/angular';
import { NotificationService } from '@core/notifications/notification.service';
import { formatRupiah } from '@core/utils/format-currency';
import {
  EMPLOYEE_GROUPS,
  EMPLOYEE_STATUSES,
  Employee,
  EmployeeSortField,
} from '../../domain/employee.model';
import { EmployeeStore } from '../../state/employee.store';
import { PaginationComponent } from '@shared/ui/pagination/pagination.component';
import {
  SearchableSelectComponent,
  SelectOption,
} from '@shared/ui/searchable-select/searchable-select.component';
import { StatusBadgeComponent } from '@shared/ui/status-badge/status-badge.component';

@Component({
  selector: 'app-employee-list-page',
  imports: [
    RouterLink,
    PaginationComponent,
    SearchableSelectComponent,
    StatusBadgeComponent,
    LucideArrowDown,
    LucideArrowUp,
    LucideArrowUpDown,
    LucideEye,
    LucidePencil,
    LucideRotateCcw,
    LucideSearch,
    LucideTrash2,
    LucideUserPlus,
    LucideUsers,
    LucideX,
  ],
  templateUrl: './employee-list-page.component.html',
  styleUrl: './employee-list-page.component.scss',
})
export class EmployeeListPageComponent implements OnInit {
  readonly store = inject(EmployeeStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);

  readonly groups = EMPLOYEE_GROUPS;
  readonly statuses = EMPLOYEE_STATUSES;
  readonly sortOptions: readonly SelectOption[] = [
    { label: 'Nama', value: 'firstName' },
    { label: 'Username', value: 'username' },
    { label: 'Group', value: 'group' },
    { label: 'Basic Salary', value: 'basicSalary' },
    { label: 'Status', value: 'status' },
  ];

  ngOnInit(): void {
    const snapshotParams = this.route.snapshot.queryParams;
    if (Object.keys(snapshotParams).length > 0) {
      this.store.syncFromUrlParams(snapshotParams);
    } else {
      this.syncUrlWithStore();
    }
  }

  onKeywordChange(event: Event): void {
    const searchText = (event.target as HTMLInputElement).value;
    this.store.updateQuery({ searchText }, true);
    this.syncUrlWithStore();
  }

  clearKeyword(): void {
    this.store.updateQuery({ searchText: '' }, true);
    this.syncUrlWithStore();
  }

  onGroupSelect(group: string): void {
    this.store.updateQuery({ group }, true);
    this.syncUrlWithStore();
  }

  onStatusSelect(status: string): void {
    this.store.updateQuery({ status }, true);
    this.syncUrlWithStore();
  }

  resetFilters(): void {
    this.store.resetFilters();
    this.syncUrlWithStore();
  }

  toggleSort(field: EmployeeSortField): void {
    this.store.toggleSort(field);
    this.syncUrlWithStore();
  }

  onMobileSortSelect(field: string): void {
    this.store.updateQuery({ sortField: field as EmployeeSortField, page: 1 });
    this.syncUrlWithStore();
  }

  onPageChange(page: number): void {
    this.store.updateQuery({ page });
    this.syncUrlWithStore();
  }

  onPageSizeChange(pageSize: number): void {
    this.store.updateQuery({ pageSize, page: 1 });
    this.syncUrlWithStore();
  }

  onEditEmployee(emp: Employee): void {
    void this.router.navigate(['/employees', emp.username, 'edit']);
  }

  onDummyDelete(emp: Employee): void {
    this.notifications.showDanger(
      'Aksi Delete (Dummy)',
      `Anda menekan tombol Delete untuk ${emp.firstName} ${emp.lastName} (@${emp.username}).`,
    );
  }

  formatSalary(amount: number): string {
    return formatRupiah(amount);
  }

  isSortedBy(field: EmployeeSortField, direction: 'asc' | 'desc'): boolean {
    const query = this.store.listQuery();
    return query.sortField === field && query.sortDirection === direction;
  }

  ariaSort(field: EmployeeSortField): 'ascending' | 'descending' | 'none' {
    const query = this.store.listQuery();
    if (query.sortField !== field) {
      return 'none';
    }
    return query.sortDirection === 'asc' ? 'ascending' : 'descending';
  }

  private syncUrlWithStore(): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: this.store.toUrlQueryParams(),
      replaceUrl: true,
    });
  }
}
