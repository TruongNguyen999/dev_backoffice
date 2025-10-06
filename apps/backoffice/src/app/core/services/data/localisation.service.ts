import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/firestore';
import { map, switchMap } from 'rxjs/operators';
import { AppContext } from '../app-context.service';

@Injectable({
  providedIn: 'root'
})
export class LocalisationService {
  constructor(
    private fs: AngularFirestore,
    private appContext: AppContext
  ) {}

  getLocalisations(langPath: string) {
    const path = langPath.replace('/', '.');
    return this.appContext.companyId$.pipe(
      switchMap(companyId => {
        return this.fs
          .collection('companies')
          .doc(companyId)
          .collection('localisation_v2')
          .doc(path)
          .get().pipe(
            map(value => value.data())
          );
      })
    );
  }
}
