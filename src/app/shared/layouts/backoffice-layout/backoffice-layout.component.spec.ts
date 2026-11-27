import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { BackofficeLayoutComponent } from './backoffice-layout.component';

describe('BackofficeLayoutComponent', () => {
  it('keeps Employee List active on list, add, detail, and edit routes without Add Employee in sidebar', async () => {
    await TestBed.configureTestingModule({
      imports: [BackofficeLayoutComponent],
      providers: [
        provideRouter([
          { path: 'employees', component: BackofficeLayoutComponent },
          { path: 'employees/add', component: BackofficeLayoutComponent },
          { path: 'employees/:username', component: BackofficeLayoutComponent },
          { path: 'employees/:username/edit', component: BackofficeLayoutComponent },
        ]),
      ],
    }).compileComponents();

    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(BackofficeLayoutComponent);

    await router.navigateByUrl('/employees');
    fixture.detectChanges();
    expect(fixture.componentInstance.isEmployeeListActive()).toBeTrue();
    expect(fixture.nativeElement.textContent).not.toContain('Add Employee');

    await router.navigateByUrl('/employees/siti.nugroho');
    fixture.detectChanges();
    expect(fixture.componentInstance.isEmployeeListActive()).toBeTrue();

    await router.navigateByUrl('/employees/siti.nugroho/edit');
    fixture.detectChanges();
    expect(fixture.componentInstance.isEmployeeListActive()).toBeTrue();

    await router.navigateByUrl('/employees/add');
    fixture.detectChanges();
    expect(fixture.componentInstance.isEmployeeListActive()).toBeTrue();
  });
});
