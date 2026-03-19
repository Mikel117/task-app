import { TestBed } from '@angular/core/testing';
import { TaskService } from './task.service';
import { CreateTaskDto } from '../models/task.model';

describe('TaskService', () => {
  let service: TaskService;

  const sampleDto: CreateTaskDto = {
    title: 'Test task',
    description: 'A test description',
    priority: 'medium',
    tags: ['test', 'unit'],
    dueDate: '2026-04-01',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TaskService);
  });

  it('should start with an empty task list', () => {
    expect(service.tasks()).toEqual([]);
  });

  describe('create', () => {
    it('should add a task with correct defaults', () => {
      const task = service.create(sampleDto);

      expect(task.title).toBe('Test task');
      expect(task.status).toBe('pending');
      expect(task.synced).toBe(false);
      expect(task.id).toBeTruthy();
      expect(service.tasks().length).toBe(1);
    });

    it('should generate unique ids', () => {
      const t1 = service.create(sampleDto);
      const t2 = service.create({ ...sampleDto, title: 'Another' });
      expect(t1.id).not.toBe(t2.id);
    });
  });

  describe('update', () => {
    it('should update fields and mark as unsynced', () => {
      const task = service.create(sampleDto);
      const updated = service.update(task.id, {
        title: 'Updated title',
        status: 'in-progress',
      });

      expect(updated!.title).toBe('Updated title');
      expect(updated!.status).toBe('in-progress');
      expect(updated!.synced).toBe(false);
    });

    it('should return null for non-existent id', () => {
      const result = service.update('non-existent', { title: 'Nope' });
      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('should remove an existing task', () => {
      const task = service.create(sampleDto);
      const deleted = service.delete(task.id);

      expect(deleted).toBe(true);
      expect(service.tasks().length).toBe(0);
    });

    it('should return false for non-existent id', () => {
      expect(service.delete('non-existent')).toBe(false);
    });
  });

  describe('getById', () => {
    it('should return the task by id', () => {
      const task = service.create(sampleDto);
      expect(service.getById(task.id)).toEqual(task);
    });

    it('should return undefined for unknown id', () => {
      expect(service.getById('unknown')).toBeUndefined();
    });
  });

  describe('computed signals', () => {
    it('should group tasks by status', () => {
      service.create(sampleDto);
      const t2 = service.create({ ...sampleDto, title: 'T2' });
      const t3 = service.create({ ...sampleDto, title: 'T3' });

      service.update(t2.id, { status: 'in-progress' });
      service.update(t3.id, { status: 'done' });

      expect(service.pendingTasks().length).toBe(1);
      expect(service.inProgressTasks().length).toBe(1);
      expect(service.doneTasks().length).toBe(1);
    });

    it('should sort tasks by priority', () => {
      service.create({ ...sampleDto, title: 'Low', priority: 'low' });
      service.create({ ...sampleDto, title: 'High', priority: 'high' });
      service.create({ ...sampleDto, title: 'Med', priority: 'medium' });

      const sorted = service.tasksByPriority();
      expect(sorted[0].title).toBe('High');
      expect(sorted[1].title).toBe('Med');
      expect(sorted[2].title).toBe('Low');
    });
  });

  describe('loadTasks', () => {
    it('should replace all tasks', () => {
      service.create(sampleDto);
      expect(service.tasks().length).toBe(1);

      service.loadTasks([]);
      expect(service.tasks().length).toBe(0);
    });
  });

  describe('markSynced', () => {
    it('should set synced to true', () => {
      const task = service.create(sampleDto);
      expect(task.synced).toBe(false);

      service.markSynced(task.id);
      expect(service.getById(task.id)!.synced).toBe(true);
    });
  });
});
