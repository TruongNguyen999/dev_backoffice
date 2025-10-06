import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/firestore';
import { slug } from '@bo/shared/utils/strings';
import { of, throwError } from 'rxjs';
import { catchError, filter, map, switchMap, take, tap } from 'rxjs/operators';

const CACHE_GEOJSON: { [key: string]: object | string } = {};

@Injectable({
  providedIn: 'root'
})
export class GeoService {
  availableCountries = ['vn'];

  constructor(private fs: AngularFirestore, private http: HttpClient) {
  }

  getGeoJsonByCountry(country: string) {
    country = country ? country.toLowerCase() : '';
    if (this.availableCountries.includes(country)) {
      const cacheKey = `${country}.${country}.level.0`;
      const cache = CACHE_GEOJSON[cacheKey];

      if (cache) {
        return of(cache);
      }

      return this.fs
        .doc<{ geojsonUrl: string }>(`geodata/${country}`)
        .valueChanges()
        .pipe(
          filter(x => Boolean(x)),
          take(1),
          map(data => data.geojsonUrl),
          switchMap(url => {
            if (typeof url === 'string') {
              return this.http.get(url).pipe(
                catchError(() => url)
              );
            }
            return of(url);
          }),
          tap(data => {
            CACHE_GEOJSON[cacheKey] = data;
          })
        );
    }
    return throwError(new Error('404 Not Found!'));
  }

  getGeoJsonByCountryAndProvince(country: string, province: string) {
    province = slug(province);
    country = country ? country.toLowerCase() : '';
    province = province ? province.toLowerCase() : '';
    if (this.availableCountries.includes(country)) {
      const cacheKey = `${country}.${province}.level.1`;
      const cache = CACHE_GEOJSON[cacheKey];

      if (cache) {
        return of(cache);
      }
      return this.fs
        .doc<{ geojsonUrl: string }>(`geodata/${country}/provinces/${province}`)
        .valueChanges()
        .pipe(
          filter(x => Boolean(x)),
          take(1),
          map(data => data.geojsonUrl),
          switchMap(url => {
            if (typeof url === 'string') {
              return this.http.get(url).pipe(
                catchError(() => url)
              );
            }
            return of(url);
          }),
          tap(data => {
            CACHE_GEOJSON[cacheKey] = data;
          })
        );
    }
    return throwError(new Error('404 Not Found!'));
  }
}
