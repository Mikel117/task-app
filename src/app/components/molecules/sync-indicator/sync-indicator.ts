import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { SyncService } from '../../../services/sync.service';

@Component({
  selector: 'app-sync-indicator',
  imports: [DatePipe],
  templateUrl: './sync-indicator.html',
  styleUrl: './sync-indicator.scss',
})
export class SyncIndicator {
  protected readonly syncService = inject(SyncService);

  onSync(): void {
    this.syncService.triggerSync();
  }
}
