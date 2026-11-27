import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { EmployeeStore } from '../../state/employee.store';
import { EmployeeDetailPageComponent } from './employee-detail-page.component';

describe('EmployeeDetailPageComponent', () => {
  it('displays formatted Rp. xx.xxx,xx salary and restores previous search query on OK', async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeDetailPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({ username: 'budi.santoso' }) },
            paramMap: of(convertToParamMap({ username: 'budi.santoso' })),
          },
        },
      ],
    }).compileComponents();

    const store = TestBed.inject(EmployeeStore);
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate').and.resolveTo(true);

    store.updateQuery({ searchText: 'budi', group: 'Engineering', pageSize: 25 }, false);

    const fixture = TestBed.createComponent(EmployeeDetailPageComponent);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Budi Santoso');
    expect(text).toMatch(/Rp\.\s[\d.]+,\d{2}/);

    fixture.componentInstance.goBackToList();

    expect(navigateSpy).toHaveBeenCalledWith(['/employees'], {
      queryParams: jasmine.objectContaining({
        q: 'budi',
        group: 'Engineering',
        pageSize: 25,
      }),
    });
  });
});
