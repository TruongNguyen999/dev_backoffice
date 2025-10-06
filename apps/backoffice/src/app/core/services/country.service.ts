import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface Country {
  name: string;
  dial_code: string;
  code: string;
}

@Injectable({
  providedIn: 'root'
})
export class CountryService {

  constructor(
    private http: HttpClient,
  ) { }

  getCountries(): Observable<Country[]> {
    return this.http
      .disableApiPrefix()
      .cache()
      .get<any>('/assets/configs/countries.json')
  }

}
