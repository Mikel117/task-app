import { computed, effect, inject, Injectable, signal } from '@angular/core';
import {
  CreateTaskDto,
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskDto,
} from '../models/task.model';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly storage = inject(StorageService);
  private readonly _tasks = signal<Task[]>(this.storage.load());

  constructor() {
    effect(() => {
      this.storage.save(this._tasks());
    });
  }

  readonly tasks = this._tasks.asReadonly();

  readonly pendingTasks = computed(() =>
    this._tasks().filter((t) => t.status === 'pending'),
  );

  readonly inProgressTasks = computed(() =>
    this._tasks().filter((t) => t.status === 'in-progress'),
  );

  readonly doneTasks = computed(() =>
    this._tasks().filter((t) => t.status === 'done'),
  );

  readonly tasksByPriority = computed(() => {
    const order: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };
    return [...this._tasks()].sort(
      (a, b) => order[a.priority] - order[b.priority],
    );
  });

  /** Reemplaza el array completo (útil para hidratación desde storage). */
  loadTasks(tasks: Task[]): void {
    this._tasks.set(tasks);
  }

  create(dto: CreateTaskDto): Task {
    const now = new Date().toISOString();
    const task: Task = {
      id: crypto.randomUUID(),
      title: dto.title,
      description: dto.description,
      priority: dto.priority,
      tags: dto.tags,
      dueDate: dto.dueDate,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
      synced: false,
    };
    this._tasks.update((list) => [...list, task]);
    return task;
  }

  update(id: string, dto: UpdateTaskDto): Task | null {
    let updated: Task | null = null;
    this._tasks.update((list) =>
      list.map((t) => {
        if (t.id !== id) return t;
        updated = {
          ...t,
          ...dto,
          updatedAt: new Date().toISOString(),
          synced: false,
        };
        return updated;
      }),
    );
    return updated;
  }

  delete(id: string): boolean {
    const prev = this._tasks().length;
    this._tasks.update((list) => list.filter((t) => t.id !== id));
    return this._tasks().length < prev;
  }

  getById(id: string): Task | undefined {
    return this._tasks().find((t) => t.id === id);
  }

  markSynced(id: string): void {
    this._tasks.update((list) =>
      list.map((t) => (t.id === id ? { ...t, synced: true } : t)),
    );
  }
}
