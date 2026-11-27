import { Employee, EmployeeListQuery, EmployeeSortField, SortDirection } from './employee.model';

export interface PaginatedEmployees {
  items: Employee[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  startIndex: number;
  endIndex: number;
}

// Filters employees using strict AND across every non-empty parameter
export function filterEmployees(
  employees: readonly Employee[],
  filters: Pick<EmployeeListQuery, 'searchText' | 'group' | 'status'>,
): Employee[] {
  const keyword = filters.searchText.trim().toLowerCase();
  const groupFilter = filters.group.trim();
  const statusFilter = filters.status.trim();

  return employees.filter((emp) => {
    if (keyword) {
      const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
      const matchesKeyword =
        fullName.includes(keyword) ||
        emp.username.toLowerCase().includes(keyword) ||
        emp.email.toLowerCase().includes(keyword);

      if (!matchesKeyword) {
        return false;
      }
    }

    if (groupFilter && emp.group !== groupFilter) {
      return false;
    }

    if (statusFilter && emp.status !== statusFilter) {
      return false;
    }

    return true;
  });
}

export function sortEmployees(
  employees: readonly Employee[],
  sortField: EmployeeSortField,
  sortDirection: SortDirection,
): Employee[] {
  const directionMultiplier = sortDirection === 'asc' ? 1 : -1;

  return [...employees].sort((a, b) => {
    let comparison = 0;

    if (sortField === 'basicSalary') {
      comparison = a.basicSalary - b.basicSalary;
    } else if (sortField === 'firstName') {
      const nameA = `${a.firstName} ${a.lastName}`;
      const nameB = `${b.firstName} ${b.lastName}`;
      comparison = nameA.localeCompare(nameB, 'id', { sensitivity: 'base' });
    } else {
      comparison = a[sortField].localeCompare(b[sortField], 'id', { sensitivity: 'base' });
    }

    if (comparison === 0) {
      return a.username.localeCompare(b.username, 'id', { sensitivity: 'base' });
    }

    return comparison * directionMultiplier;
  });
}

export function paginateEmployees(
  employees: readonly Employee[],
  requestedPage: number,
  pageSize: number,
): PaginatedEmployees {
  const safePageSize = pageSize > 0 ? pageSize : 10;
  const totalItems = employees.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, requestedPage), totalPages);

  if (totalItems === 0) {
    return {
      items: [],
      totalItems: 0,
      totalPages: 1,
      currentPage: 1,
      startIndex: 0,
      endIndex: 0,
    };
  }

  const startOffset = (currentPage - 1) * safePageSize;
  const items = employees.slice(startOffset, startOffset + safePageSize);

  return {
    items,
    totalItems,
    totalPages,
    currentPage,
    startIndex: startOffset + 1,
    endIndex: startOffset + items.length,
  };
}

export function queryEmployees(
  employees: readonly Employee[],
  query: EmployeeListQuery,
): PaginatedEmployees {
  const filtered = filterEmployees(employees, query);
  const sorted = sortEmployees(filtered, query.sortField, query.sortDirection);
  return paginateEmployees(sorted, query.page, query.pageSize);
}
