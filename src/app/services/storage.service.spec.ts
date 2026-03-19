import { StorageService } from './storage.service';
import { Task } from '../models/task.model';

describe('StorageService', () => {
  let service: StorageService;

  const sampleTask: Task = {
    id: '123',
    title: 'Test',
    description: 'Desc',
    priority: 'medium',
    tags: ['a'],
    dueDate: null,
    status: 'pending',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    synced: false,
  };

  beforeEach(() => {
    localStorage.clear();
    service = new StorageService();
  });

  it('should return empty array when nothing stored', () => {
    expect(service.load()).toEqual([]);
  });

  it('should save and load tasks', () => {
    service.save([sampleTask]);
    const loaded = service.load();
    expect(loaded).toEqual([sampleTask]);
  });

  it('should return empty array on corrupted data', () => {
    localStorage.setItem('task-app:tasks', 'not-json');
    expect(service.load()).toEqual([]);
  });

  it('should return empty array if stored value is not an array', () => {
    localStorage.setItem('task-app:tasks', JSON.stringify({ not: 'array' }));
    expect(service.load()).toEqual([]);
  });

  it('should clear stored tasks', () => {
    service.save([sampleTask]);
    service.clear();
    expect(service.load()).toEqual([]);
  });
});
