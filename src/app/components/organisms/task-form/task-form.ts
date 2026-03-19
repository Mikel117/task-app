import { Component, inject, input, output, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task, CreateTaskDto, UpdateTaskDto, TaskStatus } from '../../../models/task.model';

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.scss',
})
export class TaskForm implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly task = input<Task | null>(null);

  readonly save = output<{ dto: CreateTaskDto | UpdateTaskDto; id?: string }>();
  readonly cancel = output<void>();

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(300)]],
    priority: ['medium' as 'low' | 'medium' | 'high'],
    tags: [''],
    dueDate: [''],
    status: ['pending' as TaskStatus],
  });

  readonly isEditing = () => this.task() !== null;

  ngOnInit(): void {
    const t = this.task();
    if (t) {
      this.form.patchValue({
        title: t.title,
        description: t.description,
        priority: t.priority,
        tags: t.tags.join(', '),
        dueDate: t.dueDate ?? '',
        status: t.status,
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const val = this.form.getRawValue();
    const tags = val.tags
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const t = this.task();
    if (t) {
      const dto: UpdateTaskDto = {
        title: val.title,
        description: val.description,
        priority: val.priority,
        tags,
        dueDate: val.dueDate || null,
        status: val.status,
      };
      this.save.emit({ dto, id: t.id });
    } else {
      const dto: CreateTaskDto = {
        title: val.title,
        description: val.description,
        priority: val.priority,
        tags,
        dueDate: val.dueDate || null,
      };
      this.save.emit({ dto });
    }
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
