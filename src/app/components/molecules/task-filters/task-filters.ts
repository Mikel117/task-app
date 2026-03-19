import { Component, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskPriority, TaskStatus } from '../../../models/task.model';

export interface TaskFilters {
  status: TaskStatus | 'all';
  priority: TaskPriority | 'all';
  tag: string;
  search: string;
  sortBy: 'dueDate' | 'priority' | 'createdAt';
}

export const DEFAULT_FILTERS: TaskFilters = {
  status: 'all',
  priority: 'all',
  tag: '',
  search: '',
  sortBy: 'createdAt',
};

@Component({
  selector: 'app-task-filters',
  imports: [FormsModule],
  templateUrl: './task-filters.html',
  styleUrl: './task-filters.scss',
})
export class TaskFiltersComponent {
  readonly filters = model.required<TaskFilters>();

  onFilterChange(): void {
    this.filters.set({ ...this.filters() });
  }

  onClear(): void {
    this.filters.set({ ...DEFAULT_FILTERS });
  }

  get hasActiveFilters(): boolean {
    const f = this.filters();
    return (
      f.status !== 'all' ||
      f.priority !== 'all' ||
      f.tag !== '' ||
      f.search !== ''
    );
  }
}
