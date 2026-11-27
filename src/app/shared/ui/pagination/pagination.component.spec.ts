import { TestBed } from '@angular/core/testing';
import { PaginationComponent } from './pagination.component';

describe('PaginationComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginationComponent],
    }).compileComponents();
  });

  it('emits pageChange and pageSizeChange events accurately', () => {
    const fixture = TestBed.createComponent(PaginationComponent);
    fixture.componentRef.setInput('currentPage', 1);
    fixture.componentRef.setInput('totalPages', 5);
    fixture.componentRef.setInput('totalItems', 120);
    fixture.componentRef.setInput('startIndex', 1);
    fixture.componentRef.setInput('endIndex', 25);
    fixture.componentRef.setInput('pageSize', 25);
    fixture.detectChanges();

    const pageChanges: number[] = [];
    const sizeChanges: number[] = [];
    fixture.componentInstance.pageChange.subscribe((p) => pageChanges.push(p));
    fixture.componentInstance.pageSizeChange.subscribe((s) => sizeChanges.push(s));

    fixture.componentInstance.goToPage(3);
    fixture.componentInstance.onPageSizeSelect('50');

    expect(pageChanges).toEqual([3]);
    expect(sizeChanges).toEqual([50]);
  });
});
