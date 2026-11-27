export type EmployeeStatus = 'Active' | 'Probation' | 'On Leave' | 'Inactive';

export const EMPLOYEE_STATUSES: readonly EmployeeStatus[] = [
  'Active',
  'Probation',
  'On Leave',
  'Inactive',
];

export const EMPLOYEE_GROUPS: readonly string[] = [
  'Engineering',
  'Product Management',
  'Human Resources',
  'Finance & Accounting',
  'Operations',
  'Data & Analytics',
  'Customer Support',
  'Marketing',
  'Legal & Compliance',
  'Infrastructure & Security',
];

export interface Employee {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  birthDate: string; // ISO datetime
  basicSalary: number; // double (IDR)
  status: EmployeeStatus;
  group: string;
  description: string; // ISO datetime per assessment spec
}

export type EmployeeSortField = 'firstName' | 'username' | 'group' | 'basicSalary' | 'status';

export type SortDirection = 'asc' | 'desc';

export interface EmployeeListQuery {
  searchText: string;
  group: string;
  status: string;
  sortField: EmployeeSortField;
  sortDirection: SortDirection;
  page: number;
  pageSize: number;
}

export const PAGE_SIZE_OPTIONS: readonly number[] = [10, 25, 50, 100];

export const DEFAULT_EMPLOYEE_QUERY: EmployeeListQuery = {
  searchText: '',
  group: '',
  status: '',
  sortField: 'firstName',
  sortDirection: 'asc',
  page: 1,
  pageSize: 10,
};
