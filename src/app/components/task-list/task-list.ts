import { Component, inject, signal } from '@angular/core';
import { TaskService } from '../../services/task.service';
import { SyncService } from '../../services/sync.service';
import { TaskCard } from '../task-card/task-card';
import { TaskForm } from '../task-form/task-form';
import { CreateTaskDto, Task, TaskStatus, UpdateTaskDto } from '../../models/task.model';

@Component({
  selector: 'app-task-list',
  imports: [TaskCard, TaskForm],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList {
  protected readonly taskService = inject(TaskService);
  protected readonly syncService = inject(SyncService);

  readonly showForm = signal(false);
  readonly editingTask = signal<Task | null>(null);

  onToggle(task: Task): void {
    const nextStatus: TaskStatus = task.status === 'done' ? 'pending' : 'done';
    const updated = this.taskService.update(task.id, { status: nextStatus });
    if (updated) {
      this.syncService.syncOne(updated);
    }
  }

  onEdit(task: Task): void {
    this.editingTask.set(task);
    this.showForm.set(true);
  }

  onRemove(task: Task): void {
    this.taskService.delete(task.id);
  }

  onAddNew(): void {
    this.editingTask.set(null);
    this.showForm.set(true);
  }

  onSave(event: { dto: CreateTaskDto | UpdateTaskDto; id?: string }): void {
    if (event.id) {
      const updated = this.taskService.update(event.id, event.dto as UpdateTaskDto);
      if (updated) {
        this.syncService.syncOne(updated);
      }
    } else {
      const created = this.taskService.create(event.dto as CreateTaskDto);
      this.syncService.syncOne(created);
    }
    this.showForm.set(false);
    this.editingTask.set(null);
  }

  onCancelForm(): void {
    this.showForm.set(false);
    this.editingTask.set(null);
  }
}
