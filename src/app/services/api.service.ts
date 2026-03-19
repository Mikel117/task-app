import { Injectable } from '@angular/core';
import { Task } from '../models/task.model';
import { Observable, of, throwError, delay } from 'rxjs';

/** Probabilidad de error simulado (10%). */
const ERROR_RATE = 0.1;
/** Delay simulado en ms (300-800ms). */
const MIN_DELAY = 300;
const MAX_DELAY = 800;

function randomDelay(): number {
  return Math.floor(Math.random() * (MAX_DELAY - MIN_DELAY + 1)) + MIN_DELAY;
}

function shouldFail(): boolean {
  return Math.random() < ERROR_RATE;
}

/**
 * Simula una API REST remota para tareas.
 * Cada operación devuelve un Observable con delay aleatorio
 * y una probabilidad de fallo del 10% para probar resiliencia.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  syncTask(task: Task): Observable<Task> {
    if (shouldFail()) {
      return throwError(() => new Error('Simulated network error')).pipe(
        delay(randomDelay()),
      );
    }
    return of({ ...task, synced: true }).pipe(delay(randomDelay()));
  }

  deleteTask(id: string): Observable<string> {
    if (shouldFail()) {
      return throwError(() => new Error('Simulated network error')).pipe(
        delay(randomDelay()),
      );
    }
    return of(id).pipe(delay(randomDelay()));
  }

  fetchAllTasks(localTasks: Task[]): Observable<Task[]> {
    if (shouldFail()) {
      return throwError(() => new Error('Simulated network error')).pipe(
        delay(randomDelay()),
      );
    }
    // Devuelve las tareas locales marcadas como sincronizadas (simula server state)
    return of(localTasks.map((t) => ({ ...t, synced: true }))).pipe(
      delay(randomDelay()),
    );
  }
}
