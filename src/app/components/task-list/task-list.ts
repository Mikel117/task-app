import { Component, inject, signal } from '@angular/core';
import { TaskService } from '../../services/task.service';
import { SyncService } from '../../services/sync.service';
import { TaskCard } from '../task-card/task-card';
import { Task, TaskStatus } from '../../models/task.model';

@Component({
  selector: 'app-task-list',
  imports: [TaskCard],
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
}
