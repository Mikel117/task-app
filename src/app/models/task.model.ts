export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'in-progress' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  tags: string[];
  dueDate: string | null;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  synced: boolean;
}

export type CreateTaskDto = Pick<Task, 'title' | 'description' | 'priority' | 'tags' | 'dueDate'>;
export type UpdateTaskDto = Partial<CreateTaskDto> & { status?: TaskStatus };
