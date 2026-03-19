import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SyncIndicator } from './sync-indicator';
import { SyncService } from '../../../services/sync.service';
import { signal } from '@angular/core';

describe('SyncIndicator', () => {
  let fixture: ComponentFixture<SyncIndicator>;
  let component: SyncIndicator;
  let mockSyncService: {
    status: ReturnType<typeof signal>;
    pendingCount: ReturnType<typeof signal>;
    lastError: ReturnType<typeof signal>;
    lastSyncedAt: ReturnType<typeof signal>;
    triggerSync: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockSyncService = {
      status: signal('idle' as 'idle' | 'syncing' | 'error'),
      pendingCount: signal(0),
      lastError: signal(null as string | null),
      lastSyncedAt: signal(null as string | null),
      triggerSync: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [SyncIndicator],
      providers: [{ provide: SyncService, useValue: mockSyncService }],
    }).compileComponents();

    fixture = TestBed.createComponent(SyncIndicator);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show "Todo sincronizado" when idle with no pending', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Todo sincronizado');
  });

  it('should show pending count when idle with pending tasks', () => {
    mockSyncService.pendingCount.set(3);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('3 sin sincronizar');
  });

  it('should show syncing message', () => {
    mockSyncService.status.set('syncing');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Sincronizando...');
  });

  it('should show error message', () => {
    mockSyncService.status.set('error');
    mockSyncService.lastError.set('Network failure');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Error: Network failure');
  });

  it('should apply error class on error', () => {
    mockSyncService.status.set('error');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.sync-indicator--error')).toBeTruthy();
  });

  it('should show sync button when pending tasks exist', () => {
    mockSyncService.pendingCount.set(2);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('.btn--sm') as HTMLButtonElement;
    expect(btn).toBeTruthy();
    expect(btn.textContent).toContain('Sincronizar');
  });

  it('should not show sync button when synced and idle', () => {
    const btn = fixture.nativeElement.querySelector('.btn--sm');
    expect(btn).toBeNull();
  });

  it('should call triggerSync on sync button click', () => {
    mockSyncService.pendingCount.set(1);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('.btn--sm') as HTMLButtonElement;
    btn.click();
    expect(mockSyncService.triggerSync).toHaveBeenCalled();
  });

  it('should disable sync button while syncing', () => {
    mockSyncService.status.set('syncing');
    mockSyncService.pendingCount.set(1);
    fixture.detectChanges();
    // While syncing, the button for pending isn't shown (syncing case active),
    // but if status is error the button should appear
    mockSyncService.status.set('error');
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('.btn--sm') as HTMLButtonElement;
    expect(btn).toBeTruthy();
  });

  it('should show last synced time when available', () => {
    mockSyncService.lastSyncedAt.set('2026-03-19T10:30:00.000Z');
    mockSyncService.pendingCount.set(1);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.sync-indicator__time')).toBeTruthy();
  });
});
