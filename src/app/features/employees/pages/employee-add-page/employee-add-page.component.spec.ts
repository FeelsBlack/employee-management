import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { NotificationService } from '@core/notifications/notification.service';
import { EmployeeStore } from '../../state/employee.store';
import { EmployeeAddPageComponent } from './employee-add-page.component';

describe('EmployeeAddPageComponent', () => {
  it('prevents saving when mandatory fields are empty', async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeAddPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(EmployeeAddPageComponent);
    const store = TestBed.inject(EmployeeStore);
    const initialCount = store.totalCount();
    fixture.detectChanges();

    fixture.componentInstance.saveEmployee();
    fixture.detectChanges();

    expect(store.totalCount()).toBe(initialCount);
    expect(fixture.componentInstance.employeeForm.invalid).toBeTrue();
  });

  it('rejects future birthDate, malformed email, and non-numeric basicSalary', async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeAddPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(EmployeeAddPageComponent);
    fixture.detectChanges();

    const form = fixture.componentInstance.employeeForm;
    form.setValue({
      username: 'rani.kusuma',
      firstName: 'Rani',
      lastName: 'Kusuma',
      email: 'not-an-email',
      birthDate: '2099-01-01T10:00',
      basicSalary: '10juta',
      status: 'Active',
      group: 'Data & Analytics',
      description: '2026-11-27T10:30',
    });

    expect(form.controls.email.errors?.['invalidEmail']).toBeTrue();
    expect(form.controls.birthDate.errors?.['futureDate']).toBeTrue();
    expect(form.controls.basicSalary.errors?.['notNumeric']).toBeTrue();
  });

  it('saves a valid new employee and navigates back to /employees', async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeAddPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(EmployeeAddPageComponent);
    const store = TestBed.inject(EmployeeStore);
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate').and.resolveTo(true);
    fixture.detectChanges();

    fixture.componentInstance.employeeForm.setValue({
      username: 'rani.kusuma',
      firstName: 'Rani',
      lastName: 'Kusuma',
      email: 'rani.kusuma@acmecorp.example',
      birthDate: '1995-08-17T09:00',
      basicSalary: '16500000',
      status: 'Active',
      group: 'Data & Analytics',
      description: '2026-11-27T10:30',
    });

    fixture.componentInstance.saveEmployee();

    expect(store.findByUsername('rani.kusuma')?.basicSalary).toBe(16500000);
    expect(navigateSpy).toHaveBeenCalledWith(['/employees'], jasmine.any(Object));
  });

  it('prefills and updates an existing employee in edit mode with a green success notice', async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeAddPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({ username: 'budi.santoso' }) },
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(EmployeeAddPageComponent);
    const store = TestBed.inject(EmployeeStore);
    const notifications = TestBed.inject(NotificationService);
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate').and.resolveTo(true);
    fixture.detectChanges();

    expect(fixture.componentInstance.isEditMode()).toBeTrue();
    expect(fixture.componentInstance.employeeForm.controls.firstName.value).toBe('Budi');

    fixture.componentInstance.employeeForm.controls.basicSalary.setValue('19900000');
    fixture.componentInstance.saveEmployee();

    expect(store.findByUsername('budi.santoso')?.basicSalary).toBe(19900000);
    expect(notifications.notices().at(-1)?.tone).toBe('success');
    expect(navigateSpy).toHaveBeenCalledWith(['/employees'], jasmine.any(Object));
  });
});
