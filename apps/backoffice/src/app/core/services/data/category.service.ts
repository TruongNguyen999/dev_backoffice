import { Injectable } from '@angular/core';
import { AngularFireFunctions } from '@angular/fire/functions';
import { ICategory } from '@bepos/models-v1';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  // private readonly getCategoriesByCompanyIdFn: <T>(data: any) => Observable<T>;

  // constructor(private fns: AngularFireFunctions) {
  //   this.getCategoriesByCompanyIdFn = fns.httpsCallable('getCategoriesByCompanyId');
  // }

  // getCategoriesByCompany(companyId: string): Observable<ICategory[]> {
  //   return this.getCategoriesByCompanyIdFn({ companyId });
  // }
}
