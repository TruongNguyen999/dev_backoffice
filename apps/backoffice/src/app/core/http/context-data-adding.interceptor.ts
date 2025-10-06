import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { StorageService } from '@bo/core/services';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AppContext } from '../services/app-context.service';

@Injectable({ providedIn: 'root' })
export class ContextDataAddingInterceptor implements HttpInterceptor {
  constructor(private storage: StorageService, private injector: Injector) { }

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler,
  ): Observable<HttpEvent<any>> {
    const transloco = this.injector.get(TranslocoService);
    const appContext = this.injector.get(AppContext);

    if (request.url.includes('/auth/login')) {
      return next.handle(request);
    }
    if (
      !(
        (request.url.includes(environment.serverUrl) ||
          request.url.includes(environment.apiUrl)) &&
        (request.method.toUpperCase() === 'POST' ||
          request.method.toUpperCase() === 'PATCH' ||
          request.method.toUpperCase() === 'DELETE') &&
        transloco &&
        !(
          request.url.includes('/auth/login') ||
          request.url.includes('/auth/logout')
        )
      )
    ) {
      return next.handle(request);
    }

    // TODO: quickfix for failing to login the user in!
    if (request.url.includes('/api/users/info')) {
      return next.handle(request);
    }

    if (request.url.includes('/findAll')) {
      const updatedParams = request.params.set('ui_mode', 'backoffice');
      request = request.clone({ params: updatedParams });
    }

    const user = appContext.user;
    if (!user) {
      console.warn(
        '[ContextDataAddingInterceptor] No user in AppContext — skipping header injection.',
      );
      return next.handle(request);
    }

    const companyId = user.company_id || '';
    const employeeId = user.employee_id || '';
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const lang = transloco.getActiveLang();

    const isFormData = request.body instanceof FormData;
    let newBody = { ...request.body };
    // Thêm ui_mode nếu URL chứa '/findAll' và body không phải FormData
    // if (request.url.includes('/findAll') && !isFormData) {
    //   newBody.ui_mode = 'backoffice';
    // }
    if (newBody.search_text !== undefined) {
      newBody.search = newBody.search_text;
      delete newBody.search_text;
    }
    if (newBody.size !== undefined) {
      newBody.limit = newBody.size;
      delete newBody.size;
    }

    if (newBody.sort_field) {
      newBody.orderBy = newBody.sort_field;
      delete newBody.sort_field;
    }
    if (newBody.from !== undefined) {
      const date = new Date(newBody.from);
      const yyyy = date.getUTCFullYear();
      const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
      const dd = String(date.getUTCDate()).padStart(2, '0');
      newBody.from_date = `${yyyy}-${mm}-${dd}`;

      delete newBody.from;
    }
    if (newBody.to !== undefined) {
      const date = new Date(newBody.to);
      const yyyy = date.getUTCFullYear();
      const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
      const dd = String(date.getUTCDate()).padStart(2, '0');
      newBody.to_date = `${yyyy}-${mm}-${dd}`;

      delete newBody.to;
    }

    const newRequest = request.clone({
      headers: request.headers
        // .set('ui_mode', 'backoffice')
        .set('lang', lang)
        // .set('company_id', companyId)
        //.set('x-employee-id', employeeId)
        // .set('x-site-id', companyId)
        .set('tz', timeZone),
      ...(isFormData
        ? {}
        : {
          body: newBody,
        }),
    });

    return next.handle(newRequest);
  }
}
