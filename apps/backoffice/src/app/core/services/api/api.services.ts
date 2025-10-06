import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { AuthServiceApi } from "@bo/auth/services/auth.api.service";
import { NzMessageService } from "ng-zorro-antd";
import { Observable, throwError } from "rxjs";
import { catchError, tap } from "rxjs/operators";

@Injectable({ providedIn: 'root' })
export class ApiService {
    constructor(
        private http: HttpClient,
        private router: Router,
        private message: NzMessageService,
        private authServiceApi: AuthServiceApi
    ) { }

    patch<T>(
        url: string,
        body: any = {},
        options?: { params?: HttpParams; headers?: any }
    ): Observable<T> {
        const httpOptions: any = { ...options };
        if (options && options.headers) {
            httpOptions.headers = options.headers;
        }
        return this.http.patch<T>(url, body, httpOptions).pipe(
            tap((response: any) => {
            }),
            catchError((error: any) => {
                return throwError(() => error);
            })
        );
    }

    post<T>(
        url: string,
        body: any = {},
        options: { params?: HttpParams; headers?: any; is_filter?: boolean } = {}
    ): Observable<T> {
        const httpOptions: any = {
            ...options,
            headers: {
                ...(options.headers || {}),
                ...(options.is_filter ? { is_filter: 'true' } : {}),
            }
        };

        return this.http.post<T>(url, body, httpOptions).pipe(
            tap((response: any) => {
            }),
            catchError((error: any) => {
                return throwError(error);
            })
        );
    }

    get<T>(
        url: string,
        options: { params?: HttpParams; headers?: any; is_filter?: boolean } = {}
        ): Observable<T> {
        const httpOptions: any = {
            ...options,
            headers: {
            ...(options.headers || {}),
            ...(options.is_filter ? { is_filter: 'true' } : {}),
            },
        };

        return this.http.get<T>(url, httpOptions).pipe(
            tap((response: any) => {
            }),
            catchError((error: any) => {
            return throwError(error);
            })
        );
    }


}