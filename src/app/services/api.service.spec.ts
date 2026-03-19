import { vi } from 'vitest';
import { firstValueFrom } from 'rxjs';
import { ApiService } from './api.service';
import { Task } from '../models/task.model';

describe('ApiService', () => {
  let service: ApiService;

  const sampleTask: Task = {
    id: '123',
    title: 'Test',
    description: 'Desc',
    priority: 'medium',
    tags: [],
    dueDate: null,
    status: 'pending',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    synced: false,
  };

  beforeEach(() => {
    service = new ApiService();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should return the task with synced=true on success', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    const result = await firstValueFrom(service.syncTask(sampleTask));
    expect(result.synced).toBe(true);
    expect(result.id).toBe('123');
  });

  it('should return error when simulated failure', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.05);

    await expect(
      firstValueFrom(service.syncTask(sampleTask)),
    ).rejects.toThrow('Simulated network error');
  });

  it('should return id on successful delete', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    const id = await firstValueFrom(service.deleteTask('123'));
    expect(id).toBe('123');
  });

  it('should return all tasks as synced on fetchAll', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    const tasks = await firstValueFrom(service.fetchAllTasks([sampleTask]));
    expect(tasks.length).toBe(1);
    expect(tasks[0].synced).toBe(true);
  });
});
