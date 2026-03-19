import { Component, computed, input, output } from '@angular/core';
import { Task } from '../../../models/task.model';

@Component({
  selector: 'app-task-card',
  templateUrl: './task-card.html',
  styleUrl: './task-card.scss',
})
export class TaskCard {
  readonly task = input.required<Task>();

  readonly toggle = output<Task>();
  readonly edit = output<Task>();
  readonly remove = output<Task>();

  readonly priorityClass = computed(() => `priority--${this.task().priority}`);
  readonly isDone = computed(() => this.task().status === 'done');

  onToggle(): void {
    this.toggle.emit(this.task());
  }

  onEdit(): void {
    this.edit.emit(this.task());
  }

  onRemove(): void {
    this.remove.emit(this.task());
  }
}
