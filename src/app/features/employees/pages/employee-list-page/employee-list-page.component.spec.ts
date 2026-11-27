import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { NotificationService } from '@core/notifications/notification.service';
import { EmployeeStore } from '../../state/employee.store';
import { EmployeeListPageComponent } from './employee-list-page.component';

describe('EmployeeListPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeListPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('navigates directly to edit without toast, and triggers red notification on delete', () => {
    const fixture = TestBed.createComponent(EmployeeListPageComponent);
    const notifications = TestBed.inject(NotificationService);
    const store = TestBed.inject(EmployeeStore);
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate').and.resolveTo(true);
    fixture.detectChanges();

    expect(store.totalCount()).toBe(120);
    const firstEmployee = store.pageResult().items[0];
    const initialNotices = notifications.notices().length;

    fixture.componentInstance.onEditEmployee(firstEmployee);
    expect(notifications.notices().length).toBe(initialNotices);
    expect(navigateSpy).toHaveBeenCalledWith(['/employees', firstEmployee.username, 'edit']);

    fixture.componentInstance.onDummyDelete(firstEmployee);
    expect(notifications.notices().at(-1)?.tone).toBe('danger');
    expect(notifications.notices().at(-1)?.message).toContain(firstEmployee.username);
  });

  it('narrows rows when applying two search parameters with AND logic', () => {
    const fixture = TestBed.createComponent(EmployeeListPageComponent);
    const store = TestBed.inject(EmployeeStore);
    fixture.detectChanges();

    const target = store.employees()[0];
    store.updateQuery({ searchText: target.firstName, group: target.group }, true);
    fixture.detectChanges();

    const visible = store.pageResult().items;
    expect(visible.length).toBeGreaterThan(0);
    expect(
      visible.every(
        (emp) =>
          `${emp.firstName} ${emp.lastName} ${emp.username} ${emp.email}`
            .toLowerCase()
            .includes(target.firstName.toLowerCase()) && emp.group === target.group,
      ),
    ).toBeTrue();
  });
});
