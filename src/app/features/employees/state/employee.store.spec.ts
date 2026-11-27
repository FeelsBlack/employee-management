import { TestBed } from '@angular/core/testing';
import { EmployeeStore } from './employee.store';

describe('EmployeeStore', () => {
  let store: EmployeeStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(EmployeeStore);
  });

  it('starts with 120 seeded employees', () => {
    expect(store.totalCount()).toBe(120);
  });

  it('adds a new employee and makes it findable by username', () => {
    store.addEmployee({
      username: 'tarisa.putri',
      firstName: 'Tarisa',
      lastName: 'Putri',
      email: 'tarisa.putri@acmecorp.example',
      birthDate: '1996-04-12T08:00',
      basicSalary: 14500000,
      status: 'Active',
      group: 'Engineering',
      description: '2026-11-27T10:00',
    });

    expect(store.totalCount()).toBe(121);
    expect(store.findByUsername('tarisa.putri')?.firstName).toBe('Tarisa');
  });

  it('preserves and serializes search, group, sort, and paging state for URL restoration', () => {
    store.updateQuery({ searchText: 'budi', group: 'Engineering', pageSize: 25, page: 2 });

    const params = store.toUrlQueryParams();
    expect(params['q']).toBe('budi');
    expect(params['group']).toBe('Engineering');
    expect(params['pageSize']).toBe(25);
    expect(params['page']).toBe(2);

    store.resetFilters();
    expect(store.listQuery().searchText).toBe('');

    store.syncFromUrlParams(params);
    expect(store.listQuery().searchText).toBe('budi');
    expect(store.listQuery().group).toBe('Engineering');
    expect(store.listQuery().pageSize).toBe(25);
    expect(store.listQuery().page).toBe(2);
  });
});
