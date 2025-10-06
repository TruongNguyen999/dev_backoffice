import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import ErrorHandlerCustom from './error-handler-custom.intercepter';
import { Router } from '@angular/router';

/**
 * Adds a default error handler to all requests.
 */
@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerInterceptor implements HttpInterceptor {
  constructor(private router: Router) {}
  
  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError(error => this.errorHandler(error))
    );
  }

  private errorHandler(err: HttpErrorResponse): Observable<never> {
    if (!environment.production) { }
    const error403 = ErrorHandlerCustom(err);
    if (error403.error === 403) {
      this.router.navigateByUrl('/access-company/list');
    } else {
      return throwError(ErrorHandlerCustom(err))
    }
  }
}
