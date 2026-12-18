import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { NotificationService } from '@pulse/web/ui';
import { catchError, throwError } from 'rxjs';

/**
 * One place for unexpected HTTP errors. Validation errors (422) are
 * left to the form that sent the request, it shows them next to fields.
 */
export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const notify = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 0) {
        notify.error('Сервер недоступен. Проверьте, что API запущен.');
      } else if (error.status === 404) {
        notify.error('Запись не найдена');
      } else if (error.status >= 500) {
        notify.error('Ошибка сервера, попробуйте позже');
      }
      return throwError(() => error);
    }),
  );
};
