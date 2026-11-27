import { Injectable, computed, signal } from '@angular/core';
import { Params } from '@angular/router';
import {
  DEFAULT_EMPLOYEE_QUERY,
  EMPLOYEE_GROUPS,
  EMPLOYEE_STATUSES,
  Employee,
  EmployeeListQuery,
  EmployeeSortField,
  PAGE_SIZE_OPTIONS,
  SortDirection,
} from '../domain/employee.model';
import { queryEmployees } from '../domain/employee.query';
import { createSeedEmployees } from '../domain/employee.seed';

const VALID_SORT_FIELDS: readonly EmployeeSortField[] = [
  'firstName',
  'username',
  'group',
  'basicSalary',
  'status',
];

@Injectable({ providedIn: 'root' })
export class EmployeeStore {
  private readonly employeesState = signal<Employee[]>(createSeedEmployees(120));
  private readonly queryState = signal<EmployeeListQuery>({ ...DEFAULT_EMPLOYEE_QUERY });

  readonly employees = this.employeesState.asReadonly();
  readonly listQuery = this.queryState.asReadonly();
  readonly totalCount = computed(() => this.employeesState().length);
  readonly pageResult = computed(() => queryEmployees(this.employeesState(), this.queryState()));

  readonly hasActiveFilters = computed(() => {
    const query = this.queryState();
    return Boolean(query.searchText.trim() || query.group || query.status);
  });

  findByUsername(username: string): Employee | undefined {
    const target = username.trim().toLowerCase();
    return this.employeesState().find((emp) => emp.username.toLowerCase() === target);
  }

  hasUsername(username: string, excludeUsername?: string): boolean {
    const target = username.trim().toLowerCase();
    const excluded = excludeUsername?.trim().toLowerCase();
    if (excluded && target === excluded) {
      return false;
    }
    return this.findByUsername(target) !== undefined;
  }

  addEmployee(employee: Employee): void {
    this.employeesState.update((current) => [employee, ...current]);
  }

  updateEmployee(originalUsername: string, updated: Employee): boolean {
    const target = originalUsername.trim().toLowerCase();
    let found = false;

    this.employeesState.update((current) =>
      current.map((emp) => {
        if (emp.username.toLowerCase() === target) {
          found = true;
          return updated;
        }
        return emp;
      }),
    );

    return found;
  }

  updateQuery(partial: Partial<EmployeeListQuery>, resetPage = false): void {
    this.queryState.update((current) => ({
      ...current,
      ...partial,
      page: resetPage ? 1 : (partial.page ?? current.page),
    }));
  }

  resetFilters(): void {
    this.queryState.update((current) => ({
      ...current,
      searchText: '',
      group: '',
      status: '',
      page: 1,
    }));
  }

  toggleSort(field: EmployeeSortField): void {
    this.queryState.update((current) => {
      const nextDirection: SortDirection =
        current.sortField === field && current.sortDirection === 'asc' ? 'desc' : 'asc';

      return {
        ...current,
        sortField: field,
        sortDirection: nextDirection,
        page: 1,
      };
    });
  }

  // Restores query state from URL params when deep-linking or returning via browser history
  syncFromUrlParams(params: Params): void {
    const hasKnownParam = ['q', 'group', 'status', 'sortBy', 'sortDir', 'page', 'pageSize'].some(
      (key) => params[key] !== undefined,
    );

    if (!hasKnownParam) {
      return;
    }

    const rawGroup = typeof params['group'] === 'string' ? params['group'] : '';
    const rawStatus = typeof params['status'] === 'string' ? params['status'] : '';
    const rawSortBy = typeof params['sortBy'] === 'string' ? params['sortBy'] : '';
    const rawSortDir = params['sortDir'] === 'desc' ? 'desc' : 'asc';
    const parsedPage = Number(params['page']);
    const parsedPageSize = Number(params['pageSize']);

    const validGroup = EMPLOYEE_GROUPS.includes(rawGroup) ? rawGroup : '';
    const validStatus = (EMPLOYEE_STATUSES as readonly string[]).includes(rawStatus)
      ? rawStatus
      : '';
    const validSortField = (VALID_SORT_FIELDS as readonly string[]).includes(rawSortBy)
      ? (rawSortBy as EmployeeSortField)
      : DEFAULT_EMPLOYEE_QUERY.sortField;
    const validPageSize = PAGE_SIZE_OPTIONS.includes(parsedPageSize)
      ? parsedPageSize
      : DEFAULT_EMPLOYEE_QUERY.pageSize;
    const validPage = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

    this.queryState.set({
      searchText: typeof params['q'] === 'string' ? params['q'] : '',
      group: validGroup,
      status: validStatus,
      sortField: validSortField,
      sortDirection: rawSortDir,
      page: validPage,
      pageSize: validPageSize,
    });
  }

  toUrlQueryParams(): Params {
    const q = this.queryState();
    const params: Params = {};

    if (q.searchText.trim()) {
      params['q'] = q.searchText.trim();
    }
    if (q.group) {
      params['group'] = q.group;
    }
    if (q.status) {
      params['status'] = q.status;
    }
    if (q.sortField !== DEFAULT_EMPLOYEE_QUERY.sortField) {
      params['sortBy'] = q.sortField;
    }
    if (q.sortDirection !== DEFAULT_EMPLOYEE_QUERY.sortDirection) {
      params['sortDir'] = q.sortDirection;
    }
    if (q.page !== DEFAULT_EMPLOYEE_QUERY.page) {
      params['page'] = q.page;
    }
    if (q.pageSize !== DEFAULT_EMPLOYEE_QUERY.pageSize) {
      params['pageSize'] = q.pageSize;
    }

    return params;
  }
}
