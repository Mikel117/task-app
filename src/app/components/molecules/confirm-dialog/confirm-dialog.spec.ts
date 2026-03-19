import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComponentRef } from '@angular/core';
import { ConfirmDialog } from './confirm-dialog';

describe('ConfirmDialog', () => {
  let fixture: ComponentFixture<ConfirmDialog>;
  let component: ConfirmDialog;
  let ref: ComponentRef<ConfirmDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmDialog);
    component = fixture.componentInstance;
    ref = fixture.componentRef;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show default title and message', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.dialog__title')?.textContent).toContain('¿Estás seguro?');
    expect(el.querySelector('.dialog__message')?.textContent).toContain('Esta acción no se puede deshacer.');
  });

  it('should show custom title and message', () => {
    ref.setInput('title', 'Eliminar tarea');
    ref.setInput('message', '¿Borrar esto?');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.dialog__title')?.textContent).toContain('Eliminar tarea');
    expect(el.querySelector('.dialog__message')?.textContent).toContain('¿Borrar esto?');
  });

  it('should show custom button labels', () => {
    ref.setInput('confirmLabel', 'Sí, borrar');
    ref.setInput('cancelLabel', 'No');
    fixture.detectChanges();
    const buttons = fixture.nativeElement.querySelectorAll('.dialog__actions button');
    expect(buttons[0].textContent).toContain('No');
    expect(buttons[1].textContent).toContain('Sí, borrar');
  });

  it('should emit confirm on confirm click', () => {
    let emitted = false;
    component.confirm.subscribe(() => (emitted = true));
    const btn = fixture.nativeElement.querySelector('.btn--danger-fill') as HTMLButtonElement;
    btn.click();
    expect(emitted).toBe(true);
  });

  it('should emit cancel on cancel click', () => {
    let emitted = false;
    component.cancel.subscribe(() => (emitted = true));
    const btn = fixture.nativeElement.querySelector('.btn--secondary') as HTMLButtonElement;
    btn.click();
    expect(emitted).toBe(true);
  });

  it('should emit cancel on overlay click', () => {
    let emitted = false;
    component.cancel.subscribe(() => (emitted = true));
    const overlay = fixture.nativeElement.querySelector('.dialog-overlay') as HTMLElement;
    overlay.click();
    expect(emitted).toBe(true);
  });
});
