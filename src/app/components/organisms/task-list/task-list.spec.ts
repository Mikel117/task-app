import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskList } from './task-list';
import { TaskService } from '../../../services/task.service';
import { SyncService } from '../../../services/sync.service';
import { signal } from '@angular/core';
import { Task } from '../../../models/task.model';

const makeTasks = (): Task[] => [
  {
    id: '1',
    title: 'Pending task',
    description: '',
    priority: 'medium',
    tags: [],
    dueDate: null,
    status: 'pending',
    createdAt: '2026-03-01T00:00:00.000Z',
    updatedAt: '2026-03-01T00:00:00.000Z',
    synced: true,
  },
  {
    id: '2',
    title: 'Done task',
    description: '',
    priority: 'low',
    tags: ['done-tag'],
    dueDate: null,
    status: 'done',
    createdAt: '2026-03-02T00:00:00.000Z',
    updatedAt: '2026-03-02T00:00:00.000Z',
    synced: true,
  },
];

describe('TaskList', () => {
  let fixture: ComponentFixture<TaskList>;
  let component: TaskList;
  let tasksSignal: ReturnType<typeof signal<Task[]>>;
  let mockTaskService: Record<string, unknown>;
  let mockSyncService: Record<string, unknown>;

  beforeEach(async () => {
    tasksSignal = signal<Task[]>([]);

    mockTaskService = {
      tasks: tasksSignal,
      create: vi.fn((dto) => ({
        ...dto,
        id: '99',
        status: 'pending',
        tags: dto.tags ?? [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        synced: false,
      })),
      update: vi.fn((id, dto) => ({ ...makeTasks()[0], ...dto, id })),
      delete: vi.fn(),
    };

    mockSyncService = {
      status: signal('idle'),
      pendingCount: signal(0),
      lastError: signal(null),
      lastSyncedAt: signal(null),
      syncOne: vi.fn(),
      triggerSync: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [TaskList],
      providers: [
        { provide: TaskService, useValue: mockTaskService },
        { provide: SyncService, useValue: mockSyncService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show empty message when no tasks', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('No hay tareas todavía');
  });

  it('should show tasks grouped by status', () => {
    tasksSignal.set(makeTasks());
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const groups = el.querySelectorAll('.task-list__group');
    expect(groups.length).toBe(2); // pending + done
  });

  it('should open form on add new click', () => {
    const btn = fixture.nativeElement.querySelector('.btn--primary') as HTMLButtonElement;
    btn.click();
    fixture.detectChanges();
    expect(component.showForm()).toBe(true);
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-task-form')).toBeTruthy();
  });

  it('should close form on cancel', () => {
    component.showForm.set(true);
    fixture.detectChanges();
    component.onCancelForm();
    expect(component.showForm()).toBe(false);
  });

  it('should call taskService.create when saving new task', () => {
    const dto = { title: 'New', description: '', priority: 'medium' as const, tags: [], dueDate: null };
    component.onSave({ dto });
    expect(mockTaskService['create']).toHaveBeenCalledWith(dto);
    expect(mockSyncService['syncOne']).toHaveBeenCalled();
    expect(component.showForm()).toBe(false);
  });

  it('should call taskService.update when saving existing task', () => {
    const dto = { title: 'Updated' };
    component.onSave({ dto, id: '1' });
    expect(mockTaskService['update']).toHaveBeenCalledWith('1', dto);
    expect(mockSyncService['syncOne']).toHaveBeenCalled();
  });

  it('should show confirm dialog on remove', () => {
    const task = makeTasks()[0];
    component.onRemove(task);
    expect(component.taskToDelete()).toEqual(task);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-confirm-dialog')).toBeTruthy();
  });

  it('should delete task on confirm', () => {
    const task = makeTasks()[0];
    component.onRemove(task);
    component.onConfirmDelete();
    expect(mockTaskService['delete']).toHaveBeenCalledWith('1');
    expect(component.taskToDelete()).toBeNull();
  });

  it('should cancel delete on cancel dialog', () => {
    const task = makeTasks()[0];
    component.onRemove(task);
    component.onCancelDelete();
    expect(component.taskToDelete()).toBeNull();
    expect(mockTaskService['delete']).not.toHaveBeenCalled();
  });

  it('should toggle task status', () => {
    const task = makeTasks()[0]; // pending
    component.onToggle(task);
    expect(mockTaskService['update']).toHaveBeenCalledWith('1', { status: 'done' });
  });

  it('should toggle done task back to pending', () => {
    const task = makeTasks()[1]; // done
    component.onToggle(task);
    expect(mockTaskService['update']).toHaveBeenCalledWith('2', { status: 'pending' });
  });

  it('should filter tasks by search term', () => {
    tasksSignal.set(makeTasks());
    component.filters.set({ ...component.filters(), search: 'Pending' });
    fixture.detectChanges();
    expect(component.filteredTasks().length).toBe(1);
    expect(component.filteredTasks()[0].title).toBe('Pending task');
  });

  it('should filter tasks by status', () => {
    tasksSignal.set(makeTasks());
    component.filters.set({ ...component.filters(), status: 'done' });
    expect(component.filteredTasks().length).toBe(1);
    expect(component.filteredTasks()[0].status).toBe('done');
  });
});
