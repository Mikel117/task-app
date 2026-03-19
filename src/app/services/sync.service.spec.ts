import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ApiService } from './api.service';
import { SyncService } from './sync.service';
import { TaskService } from './task.service';
import { StorageService } from './storage.service';
import { Task } from '../models/task.model';

describe('SyncService', () => {
  let syncService: SyncService;
  let taskService: TaskService;
  let apiService: ApiService;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [TaskService, StorageService, ApiService, SyncService],
    });

    taskService = TestBed.inject(TaskService);
    apiService = TestBed.inject(ApiService);
    syncService = TestBed.inject(SyncService);
  });

  function createSampleTask(): Task {
    return taskService.create({
      title: 'Test',
      description: 'Desc',
      priority: 'medium',
      tags: [],
      dueDate: null,
    });
  }

  it('should start with idle status', () => {
    expect(syncService.status()).toBe('idle');
    expect(syncService.lastError()).toBeNull();
    expect(syncService.pendingCount()).toBe(0);
  });

  it('should count unsynced tasks as pending', () => {
    createSampleTask();
    createSampleTask();
    expect(syncService.pendingCount()).toBe(2);
  });

  it('should sync a single task successfully', () => {
    const task = createSampleTask();
    vi.spyOn(apiService, 'syncTask').mockReturnValue(
      of({ ...task, synced: true }),
    );

    syncService.syncOne(task);

    expect(taskService.getById(task.id)!.synced).toBe(true);
    expect(syncService.status()).toBe('idle');
    expect(syncService.lastSyncedAt()).toBeTruthy();
  });

  it('should set error status on sync failure', () => {
    const task = createSampleTask();
    vi.spyOn(apiService, 'syncTask').mockReturnValue(
      throwError(() => new Error('Network fail')),
    );

    syncService.syncOne(task);

    expect(syncService.status()).toBe('error');
    expect(syncService.lastError()).toBe('Network fail');
    expect(taskService.getById(task.id)!.synced).toBe(false);
  });

  it('should expose combined state signal', () => {
    createSampleTask();
    const state = syncService.state();
    expect(state.status).toBe('idle');
    expect(state.pendingCount).toBe(1);
    expect(state.lastError).toBeNull();
  });
});
