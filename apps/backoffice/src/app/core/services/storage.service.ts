import { Injectable } from '@angular/core';
import { NgForage, NgForageConfig } from 'ngforage';
import { defer, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

export enum StorageKey {
  Language = 'lang',
  CurrentUser = 'currentUser',
  CurrentSiteId = 'currentSiteId',
  currentUserPermission = 'currentUserPermission',
  CacheOptions = 'cache_options',
  PrintLabelTemplate = 'print-label-template',
}

@Injectable({ providedIn: 'root' })
export class StorageService {
  constructor(private ngForage: NgForage, private config: NgForageConfig) {
    // Configure NgForage to use localStorage
    this.config.configure({
      name: 'MyApp',
    });
  }

  set<T>(key: string | StorageKey, value: T): Observable<T> {
    return defer(() => this.ngForage.setItem(key, value)).pipe(
      tap(() => {
        //console.log(`StorageService: Set ${key}`, value)
      }), // Debug log
    );
  }

  get<T>(key: string | StorageKey): Observable<T | null> {
    return defer(() => this.ngForage.getItem<T>(key)).pipe(
      tap(value => {
        //console.log(`StorageService: Get ${key}`, value)
      }), // Debug log
    );
  }

  remove<T>(key: string | StorageKey): Observable<void> {
    return defer(() => this.ngForage.removeItem(key)).pipe(
      tap(() => {
        //console.log(`StorageService: Removed ${key}`)
      }), // Debug log
    );
  }

  clear(): Observable<void> {
    return defer(() => this.ngForage.clear()).pipe(
      tap(() => {
        //console.log('StorageService: Cleared all storage')
      }), // Debug log
    );
  }
}
