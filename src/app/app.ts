import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SyncIndicator } from './components/molecules/sync-indicator/sync-indicator';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SyncIndicator],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('task-app');
}
