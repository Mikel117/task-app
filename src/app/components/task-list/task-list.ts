import { Component, computed, inject, signal } from '@angular/core';
import { TaskService } from '../../services/task.service';
import { SyncService } from '../../services/sync.service';
import { TaskCard } from '../task-card/task-card';
import { TaskForm } from '../task-form/task-form';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';
import { CreateTaskDto, Task, TaskStatus, UpdateTaskDto } from '../../models/task.model';

@Component({
  selector: 'app-task-list',
  imports: [TaskCard, TaskForm, ConfirmDialog],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList {
  protected readonly taskService = inject(TaskService);
  protected readonly syncService = inject(SyncService);

  readonly showForm = signal(false);
  readonly editingTask = signal<Task | null>(null);
  readonly taskToDelete = signal<Task | null>(null);
  readonly deleteMessage = computed(() => {
    const task = this.taskToDelete();
    return task ? `¿Seguro que quieres eliminar "${task.title}"?` : '';
  });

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
    this.taskToDelete.set(task);
  }

  onConfirmDelete(): void {
    const task = this.taskToDelete();
    if (task) {
      this.taskService.delete(task.id);
    }
    this.taskToDelete.set(null);
  }

  onCancelDelete(): void {
    this.taskToDelete.set(null);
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
