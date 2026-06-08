import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, tap, throwError } from 'rxjs';

import { RequestLogService } from '../state/request-log.service';
import { AuthStore } from '../state/auth.store';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authStore = inject(AuthStore);
  const router = inject(Router);
  const requestLog = inject(RequestLogService);

  const startedAt = performance.now();
  const token = authStore.token();
  const entryId = requestLog.begin({
    method: req.method as 'GET' | 'POST' | 'PATCH' | 'DELETE',
    url: req.url,
    requestBody: req.body,
  });

  const decoratedReq = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      })
    : req;

  return next(decoratedReq).pipe(
    tap((event) => {
      if ('status' in event && 'body' in event) {
        requestLog.complete(entryId, {
          status: event.status,
          ok: event.status >= 200 && event.status < 300,
          durationMs: Math.round(performance.now() - startedAt),
          responseBody: event.body,
        });
      }
    }),
    catchError((error: HttpErrorResponse) => {
      requestLog.complete(entryId, {
        status: error.status,
        ok: false,
        durationMs: Math.round(performance.now() - startedAt),
        responseBody: error.error,
        error: error.message,
      });

      if (error.status === 401) {
        authStore.clearSession();
        void router.navigate(['/login']);
      }

      return throwError(() => error);
    }),
  );
};
