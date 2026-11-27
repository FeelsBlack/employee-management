import { TestBed } from '@angular/core/testing';
import { SearchableSelectComponent } from './searchable-select.component';

describe('SearchableSelectComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchableSelectComponent],
    }).compileComponents();
  });

  it('filters options in real time using the top search input', () => {
    const fixture = TestBed.createComponent(SearchableSelectComponent);
    fixture.componentRef.setInput('options', ['Engineering', 'Data & Analytics', 'Marketing']);
    fixture.componentInstance.openDropdown();
    fixture.detectChanges();

    fixture.componentInstance.searchKeyword.set('data');
    fixture.detectChanges();

    expect(fixture.componentInstance.filteredOptions().map((o) => o.value)).toEqual([
      'Data & Analytics',
    ]);
  });

  it('emits selected value and closes dropdown when an option is chosen', () => {
    const fixture = TestBed.createComponent(SearchableSelectComponent);
    fixture.componentRef.setInput('options', ['Engineering', 'Marketing']);
    const selected: string[] = [];
    fixture.componentInstance.valueChange.subscribe((val) => selected.push(val));

    fixture.componentInstance.openDropdown();
    fixture.componentInstance.selectOption('Marketing');
    fixture.detectChanges();

    expect(selected).toEqual(['Marketing']);
    expect(fixture.componentInstance.isOpen()).toBeFalse();
  });
});
