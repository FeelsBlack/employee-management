import { EMPLOYEE_GROUPS } from './employee.model';
import {
  filterEmployees,
  paginateEmployees,
  queryEmployees,
  sortEmployees,
} from './employee.query';
import { createSeedEmployees } from './employee.seed';

describe('Employee seed & query pipeline', () => {
  const seeded = createSeedEmployees(120);

  it('generates at least 100 unique employees across 10 dummy groups', () => {
    expect(seeded.length).toBeGreaterThanOrEqual(100);
    expect(EMPLOYEE_GROUPS.length).toBe(10);

    const uniqueUsernames = new Set(seeded.map((emp) => emp.username));
    expect(uniqueUsernames.size).toBe(seeded.length);
  });

  it('applies strict AND matching across keyword, group, and status filters', () => {
    const sample = seeded[0];
    const matched = filterEmployees(seeded, {
      searchText: sample.firstName,
      group: sample.group,
      status: sample.status,
    });

    expect(matched.length).toBeGreaterThan(0);
    expect(
      matched.every(
        (emp) =>
          `${emp.firstName} ${emp.lastName} ${emp.username} ${emp.email}`
            .toLowerCase()
            .includes(sample.firstName.toLowerCase()) &&
          emp.group === sample.group &&
          emp.status === sample.status,
      ),
    ).toBeTrue();

    const impossible = filterEmployees(seeded, {
      searchText: sample.username,
      group: EMPLOYEE_GROUPS.find((g) => g !== sample.group) ?? 'Marketing',
      status: '',
    });
    expect(impossible.length).toBe(0);
  });

  it('sorts employees ascending and descending by basicSalary', () => {
    const asc = sortEmployees(seeded, 'basicSalary', 'asc');
    const desc = sortEmployees(seeded, 'basicSalary', 'desc');

    expect(asc[0].basicSalary).toBeLessThanOrEqual(asc[asc.length - 1].basicSalary);
    expect(desc[0].basicSalary).toBeGreaterThanOrEqual(desc[desc.length - 1].basicSalary);
  });

  it('paginates results and clamps out-of-range page numbers', () => {
    const page2 = paginateEmployees(seeded, 2, 25);
    expect(page2.items.length).toBe(25);
    expect(page2.startIndex).toBe(26);
    expect(page2.endIndex).toBe(50);

    const overflow = queryEmployees(seeded, {
      searchText: '',
      group: '',
      status: '',
      sortField: 'firstName',
      sortDirection: 'asc',
      page: 999,
      pageSize: 10,
    });
    expect(overflow.currentPage).toBe(12);
    expect(overflow.items.length).toBe(10);
  });
});
