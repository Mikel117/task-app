import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComponentRef } from '@angular/core';
import { TaskForm } from './task-form';
import { Task, CreateTaskDto, UpdateTaskDto } from '../../../models/task.model';

const mockTask: Task = {
  id: '1',
  title: 'Existing task',
  description: 'Some description',
  priority: 'high',
  tags: ['work', 'urgent'],
  dueDate: '2026-04-01',
  status: 'in-progress',
  createdAt: '2026-03-01T00:00:00.000Z',
  updatedAt: '2026-03-01T00:00:00.000Z',
  synced: true,
};

describe('TaskForm', () => {
  let fixture: ComponentFixture<TaskForm>;
  let component: TaskForm;
  let ref: ComponentRef<TaskForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskForm],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskForm);
    component = fixture.componentInstance;
    ref = fixture.componentRef;
  });

  describe('create mode', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should show "Nueva tarea" title', () => {
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.task-form__title')?.textContent).toContain('Nueva tarea');
    });

    it('should have empty fields', () => {
      expect(component.form.getRawValue().title).toBe('');
      expect(component.form.getRawValue().description).toBe('');
      expect(component.form.getRawValue().priority).toBe('medium');
    });

    it('should not submit if title is empty', () => {
      let emitted = false;
      component.save.subscribe(() => (emitted = true));
      component.onSubmit();
      expect(emitted).toBe(false);
      expect(component.form.controls.title.touched).toBe(true);
    });

    it('should emit create dto on valid submit', () => {
      let result: { dto: CreateTaskDto | UpdateTaskDto; id?: string } | undefined;
      component.save.subscribe((e) => (result = e));

      component.form.patchValue({ title: 'New task', description: 'Desc', tags: 'a, b' });
      component.onSubmit();

      expect(result).toBeDefined();
      expect(result!.id).toBeUndefined();
      expect(result!.dto.title).toBe('New task');
      expect((result!.dto as CreateTaskDto).tags).toEqual(['a', 'b']);
    });

    it('should emit cancel on cancel click', () => {
      let emitted = false;
      component.cancel.subscribe(() => (emitted = true));
      component.onCancel();
      expect(emitted).toBe(true);
    });
  });

  describe('edit mode', () => {
    beforeEach(() => {
      ref.setInput('task', mockTask);
      fixture.detectChanges();
    });

    it('should show "Editar tarea" title', () => {
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.task-form__title')?.textContent).toContain('Editar tarea');
    });

    it('should pre-fill form with task data', () => {
      const val = component.form.getRawValue();
      expect(val.title).toBe('Existing task');
      expect(val.description).toBe('Some description');
      expect(val.priority).toBe('high');
      expect(val.tags).toBe('work, urgent');
      expect(val.dueDate).toBe('2026-04-01');
      expect(val.status).toBe('in-progress');
    });

    it('should show status selector in edit mode', () => {
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('#status')).toBeTruthy();
    });

    it('should emit update dto with id on submit', () => {
      let result: { dto: CreateTaskDto | UpdateTaskDto; id?: string } | undefined;
      component.save.subscribe((e) => (result = e));

      component.form.patchValue({ title: 'Updated title' });
      component.onSubmit();

      expect(result).toBeDefined();
      expect(result!.id).toBe('1');
      expect(result!.dto.title).toBe('Updated title');
    });
  });

  describe('validation', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should require title with min 2 chars', () => {
      component.form.patchValue({ title: 'A' });
      expect(component.form.controls.title.valid).toBe(false);

      component.form.patchValue({ title: 'AB' });
      expect(component.form.controls.title.valid).toBe(true);
    });

    it('should limit description to 300 chars', () => {
      component.form.patchValue({ description: 'x'.repeat(301) });
      expect(component.form.controls.description.valid).toBe(false);

      component.form.patchValue({ description: 'x'.repeat(300) });
      expect(component.form.controls.description.valid).toBe(true);
    });
  });
});
