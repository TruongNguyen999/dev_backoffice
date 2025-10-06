import { Injectable } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/auth';
import { StorageService } from '@bo/core/services';
import * as firebase from 'firebase';
import { defer, Observable, of } from 'rxjs';
import { map, switchMap, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  public authState$: Observable<firebase.User> = this.afAuth.authState;
  public isAuthenticated$ = this.authState$.pipe(map(user => !!(user && user.email)));
  public user: firebase.User = null;

  constructor(
    private afAuth: AngularFireAuth,
    private storage: StorageService,
  ) {
    this.authState$.subscribe(user => {
      this.user = user;
      if (user) {
        this.storage.set('firebase_user', user).subscribe();
      }
    });
  }

  isAuthenticated() {
    return !!(this.user && this.user.email);
  }

  signIn({ username, password }: { username: string; password: string }): Observable<firebase.auth.UserCredential> {
    return defer(() => this.afAuth.auth.signInWithEmailAndPassword(username, password)).pipe(
      tap(credential => {
        this.storage.set('firebase_user', credential.user).subscribe();
      })
    );
  }

  signOut(): Observable<void> {
    return defer(() => {
      return this.storage.remove('firebase_user').pipe(
        switchMap(() => this.afAuth.auth.signOut()),
        tap(() => {
          this.user = null;
          this.isAuthenticated$ = of(false);
        })
      );
    });
  }
}