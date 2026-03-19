import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, EMPTY, Observable, Subject, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Task } from '../models/task.model';
import { ApiService } from './api.service';
import { TaskService } from './task.service';

export type SyncStatus = 'idle' | 'syncing' | 'error';

export interface SyncState {
  status: SyncStatus;
  pendingCount: number;
  lastError: string | null;
  lastSyncedAt: string | null;
}

@Injectable({ providedIn: 'root' })
export class SyncService {
  private readonly api = inject(ApiService);
  private readonly taskService = inject(TaskService);

  private readonly _status = signal<SyncStatus>('idle');
  private readonly _lastError = signal<string | null>(null);
  private readonly _lastSyncedAt = signal<string | null>(null);

  private readonly syncTrigger$ = new Subject<void>();

  readonly status = this._status.asReadonly();
  readonly lastError = this._lastError.asReadonly();
  readonly lastSyncedAt = this._lastSyncedAt.asReadonly();

  readonly pendingCount = computed(
    () => this.taskService.tasks().filter((t) => !t.synced).length,
  );

  readonly state = computed<SyncState>(() => ({
    status: this._status(),
    pendingCount: this.pendingCount(),
    lastError: this._lastError(),
    lastSyncedAt: this._lastSyncedAt(),
  }));

  constructor() {
    this.syncTrigger$
      .pipe(
        switchMap(() => this.syncAllPending()),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  /** Dispara sincronización de todas las tareas pendientes. */
  triggerSync(): void {
    this.syncTrigger$.next();
  }

  /** Sincroniza una tarea individual. */
  syncOne(task: Task): void {
    this._status.set('syncing');
    this._lastError.set(null);

    this.api.syncTask(task).subscribe({
      next: () => {
        this.taskService.markSynced(task.id);
        this._lastSyncedAt.set(new Date().toISOString());
        if (this.pendingCount() === 0) {
          this._status.set('idle');
        }
      },
      error: (err: Error) => {
        this._status.set('error');
        this._lastError.set(err.message);
      },
    });
  }

  private syncAllPending() {
    const pending = this.taskService.tasks().filter((t) => !t.synced);
    if (pending.length === 0) {
      this._status.set('idle');
      return EMPTY;
    }

    this._status.set('syncing');
    this._lastError.set(null);

    // Sincronizar secuencialmente para evitar race conditions
    return new Observable<void>((subscriber) => {
      let index = 0;

      const syncNext = () => {
        if (index >= pending.length) {
          this._status.set('idle');
          this._lastSyncedAt.set(new Date().toISOString());
          subscriber.complete();
          return;
        }

        const task = pending[index];
        this.api
          .syncTask(task)
          .pipe(
            catchError((err: Error) => {
              this._status.set('error');
              this._lastError.set(err.message);
              // Continuar con las siguientes a pesar del error
              return EMPTY;
            }),
          )
          .subscribe({
            next: () => {
              this.taskService.markSynced(task.id);
            },
            complete: () => {
              index++;
              syncNext();
            },
          });
      };

      syncNext();
    });
  }
}
