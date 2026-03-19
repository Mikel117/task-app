import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComponentRef } from '@angular/core';
import { TaskFiltersComponent, DEFAULT_FILTERS, TaskFilters } from './task-filters';

describe('TaskFiltersComponent', () => {
  let fixture: ComponentFixture<TaskFiltersComponent>;
  let component: TaskFiltersComponent;
  let ref: ComponentRef<TaskFiltersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskFiltersComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskFiltersComponent);
    component = fixture.componentInstance;
    ref = fixture.componentRef;
    ref.setInput('filters', { ...DEFAULT_FILTERS });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default filters', () => {
    expect(component.filters()).toEqual(DEFAULT_FILTERS);
  });

  it('should not have active filters by default', () => {
    expect(component.hasActiveFilters).toBe(false);
  });

  it('should detect active filters when status is set', () => {
    component.filters.set({ ...DEFAULT_FILTERS, status: 'pending' });
    expect(component.hasActiveFilters).toBe(true);
  });

  it('should detect active filters when search is set', () => {
    component.filters.set({ ...DEFAULT_FILTERS, search: 'test' });
    expect(component.hasActiveFilters).toBe(true);
  });

  it('should show clear button when filters are active', () => {
    component.filters.set({ ...DEFAULT_FILTERS, priority: 'high' });
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.task-filters__clear')).toBeTruthy();
  });

  it('should not show clear button when no active filters', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.task-filters__clear')).toBeNull();
  });

  it('should clear filters on clear click', () => {
    component.filters.set({ ...DEFAULT_FILTERS, status: 'done', search: 'test' });
    fixture.detectChanges();
    component.onClear();
    expect(component.filters()).toEqual(DEFAULT_FILTERS);
  });

  it('should render filter selects', () => {
    const el = fixture.nativeElement as HTMLElement;
    const selects = el.querySelectorAll('select');
    expect(selects.length).toBe(3); // status, priority, sortBy
  });
});
