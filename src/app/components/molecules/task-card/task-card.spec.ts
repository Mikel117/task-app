import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComponentRef } from '@angular/core';
import { TaskCard } from './task-card';
import { Task } from '../../../models/task.model';

const mockTask: Task = {
  id: '1',
  title: 'Test task',
  description: 'A description',
  priority: 'high',
  tags: ['work', 'urgent'],
  dueDate: '2026-04-01',
  status: 'pending',
  createdAt: '2026-03-01T00:00:00.000Z',
  updatedAt: '2026-03-01T00:00:00.000Z',
  synced: false,
};

describe('TaskCard', () => {
  let fixture: ComponentFixture<TaskCard>;
  let component: TaskCard;
  let ref: ComponentRef<TaskCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskCard],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskCard);
    component = fixture.componentInstance;
    ref = fixture.componentRef;
    ref.setInput('task', mockTask);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the task title', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.task-card__title')?.textContent).toContain('Test task');
  });

  it('should display the description', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.task-card__desc')?.textContent).toContain('A description');
  });

  it('should display tags', () => {
    const el = fixture.nativeElement as HTMLElement;
    const tags = el.querySelectorAll('.tag');
    expect(tags.length).toBe(2);
    expect(tags[0].textContent).toContain('work');
    expect(tags[1].textContent).toContain('urgent');
  });

  it('should apply priority class', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.priority--high')).toBeTruthy();
  });

  it('should show sync pending badge when not synced', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.badge--sync')).toBeTruthy();
  });

  it('should apply done class when status is done', () => {
    ref.setInput('task', { ...mockTask, status: 'done' });
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.task-card--done')).toBeTruthy();
  });

  it('should emit toggle on toggle click', () => {
    let emitted: Task | undefined;
    component.toggle.subscribe((t) => (emitted = t));
    const btn = fixture.nativeElement.querySelector('.task-card__toggle') as HTMLButtonElement;
    btn.click();
    expect(emitted).toEqual(mockTask);
  });

  it('should emit edit on edit click', () => {
    let emitted: Task | undefined;
    component.edit.subscribe((t) => (emitted = t));
    const btn = fixture.nativeElement.querySelector('[aria-label="Editar tarea"]') as HTMLButtonElement;
    btn.click();
    expect(emitted).toEqual(mockTask);
  });

  it('should emit remove on remove click', () => {
    let emitted: Task | undefined;
    component.remove.subscribe((t) => (emitted = t));
    const btn = fixture.nativeElement.querySelector('[aria-label="Eliminar tarea"]') as HTMLButtonElement;
    btn.click();
    expect(emitted).toEqual(mockTask);
  });

  it('should show due date when present', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.task-card__due')?.textContent).toContain('2026-04-01');
  });

  it('should not show due date when absent', () => {
    ref.setInput('task', { ...mockTask, dueDate: null });
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.task-card__due')).toBeNull();
  });
});
