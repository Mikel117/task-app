import { Component, computed, inject, signal } from '@angular/core';
import { TaskService } from '../../../services/task.service';
import { SyncService } from '../../../services/sync.service';
import { TaskCard } from '../../molecules/task-card/task-card';
import { TaskForm } from '../task-form/task-form';
import { ConfirmDialog } from '../../molecules/confirm-dialog/confirm-dialog';
import { TaskFiltersComponent, TaskFilters, DEFAULT_FILTERS } from '../../molecules/task-filters/task-filters';
import { CreateTaskDto, Task, TaskPriority, TaskStatus, UpdateTaskDto } from '../../../models/task.model';

@Component({
  selector: 'app-task-list',
  imports: [TaskCard, TaskForm, ConfirmDialog, TaskFiltersComponent],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList {
  protected readonly taskService = inject(TaskService);
  protected readonly syncService = inject(SyncService);

  readonly showForm = signal(false);
  readonly editingTask = signal<Task | null>(null);
  readonly taskToDelete = signal<Task | null>(null);
  readonly filters = signal<TaskFilters>({ ...DEFAULT_FILTERS });

  readonly deleteMessage = computed(() => {
    const task = this.taskToDelete();
    return task ? `¿Seguro que quieres eliminar "${task.title}"?` : '';
  });

  readonly filteredTasks = computed(() => {
    const f = this.filters();
    let tasks = this.taskService.tasks();

    // Filter by status
    if (f.status !== 'all') {
      tasks = tasks.filter((t) => t.status === f.status);
    }

    // Filter by priority
    if (f.priority !== 'all') {
      tasks = tasks.filter((t) => t.priority === f.priority);
    }

    // Filter by tag
    if (f.tag) {
      const tagLower = f.tag.toLowerCase();
      tasks = tasks.filter((t) =>
        t.tags.some((tag) => tag.toLowerCase().includes(tagLower)),
      );
    }

    // Filter by search text
    if (f.search) {
      const searchLower = f.search.toLowerCase();
      tasks = tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(searchLower) ||
          t.description.toLowerCase().includes(searchLower),
      );
    }

    // Sort
    const priorityOrder: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };
    return [...tasks].sort((a, b) => {
      switch (f.sortBy) {
        case 'priority':
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        case 'dueDate': {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return a.dueDate.localeCompare(b.dueDate);
        }
        case 'createdAt':
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
  });

  readonly filteredPending = computed(() =>
    this.filteredTasks().filter((t) => t.status === 'pending'),
  );
  readonly filteredInProgress = computed(() =>
    this.filteredTasks().filter((t) => t.status === 'in-progress'),
  );
  readonly filteredDone = computed(() =>
    this.filteredTasks().filter((t) => t.status === 'done'),
  );
  readonly isFiltering = computed(() => {
    const f = this.filters();
    return f.status !== 'all' || f.priority !== 'all' || f.tag !== '' || f.search !== '';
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
