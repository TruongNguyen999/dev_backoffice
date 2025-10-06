/// <reference types="@types/googlemaps" />
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Site } from '@bepos/models-v1';
import { AppContext } from '@bo/core/services/app-context.service';
import { HeaderService } from '@bo/core/services/header.service';
import { getRegion } from '@bo/core/utils/geo.util';
import { flatten } from 'lodash-es';
import { BehaviorSubject, Observable, of, Subject } from 'rxjs';
import {
  distinctUntilChanged,
  filter,
  first,
  map,
  share,
  startWith,
  switchMap,
  takeUntil,
  withLatestFrom
} from 'rxjs/operators';
import { GeoService } from '../../services/geo.service';
import { GroupedSiteInfo, SitesService } from '../../services/sites.service';

const RADIUS_MAP = [
  500_000,
  200_000,
  100_000,
  80_000,
  40_000,
  20_000,
  10_000,
  8_000,
  6_000,
  4000,
  2800,
  1600,
  1000,
  800,
  500,
  200,
  100,
  50,
  20,
  10
];

function checkAvailableMap(countryCode: string) {
  if (!countryCode || typeof countryCode !== 'string') {
    return false;
  }
  const code = countryCode.toUpperCase();
  return code === 'VN';
}

@Component({
  selector: 'be-location-maps',
  templateUrl: './location-maps.component.html',
  styleUrls: ['./location-maps.component.scss']
})
export class LocationMapsComponent implements OnInit, OnDestroy {
  private destroyed$ = new Subject<void>();
  lat: number;
  lng: number;
  gMap$ = new BehaviorSubject<google.maps.Map>(null);
  zoomLevel$ = new BehaviorSubject(6);
  circleRadius$ = this.zoomLevel$.pipe(
    map(zoomLevel => {
      return RADIUS_MAP[zoomLevel] || 10;
    })
  );
  geoCoder$: Observable<google.maps.Geocoder>;

  sitesWithGeoInfo: Site[] = [];
  sitesGrouped: GroupedSiteInfo[] = [];
  operationStatus = {
    totalOpened: 0,
    totalOpening: 0
  };

  selectProvince$ = new Subject<string>();

  countryGeoJson: string | object | null = null;
  enableMapFeature$: Observable<{ countryCode: string; enable: boolean }> = this.appContext.user$.pipe(
    map(user => {
      return user.country_code || "VN";
    }),
    map(countryCode => {
      return {
        countryCode,
        enable: checkAvailableMap(countryCode)
      };
    }),
    startWith({
      countryCode: '',
      enable: false
    }),
    share()
  );

  provinceGeoJson$ = this.selectProvince$.pipe(
    distinctUntilChanged(),
    withLatestFrom(this.enableMapFeature$),
    switchMap(([province, res]) => {
      if (province && res.enable) {
        return this.geoService.getGeoJsonByCountryAndProvince(res.countryCode, province);
      }
      return of(null);
    })
  );

  constructor(
    private appContext: AppContext,
    private sitesService: SitesService,
    private geoService: GeoService,
    public header: HeaderService
  ) {
  }

  ngOnInit() {
    this.header.title = 'location_maps_page_title';
    // get list sites with location information
    const googleMap$ = this.gMap$.pipe(
      filter(x => !!x),
      first()
    );
    this.geoCoder$ = googleMap$.pipe(
      map(() => new google.maps.Geocoder()) // defer execution
    );

    this.enableMapFeature$
      .pipe(
        switchMap(res => {
          return this.geoCoder$.pipe(
            switchMap(geoCoder =>
              this.getCompanyCountryGeo(geoCoder, getRegion(res.countryCode))
            ),
            withLatestFrom(googleMap$)
          );
        }),
        takeUntil(this.destroyed$)
      )
      .subscribe(([results, googleMap]) => {
        const result = results[0];
        const location = result.geometry.location;
        googleMap.setCenter(location);
        this.lat = location.lat();
        this.lng = location.lng();
      });
    this.enableMapFeature$
      .pipe(
        switchMap(res => {
          if (res.enable) {
            return this.sitesService.getSitesWithGeoInfo().pipe(
              map(grouped => {
                const siteWithGeoInfo = flatten(
                  grouped.map(group => {
                    if (!group.sites) {
                      return [];
                    }
                    return group.sites.filter(site => site.location);
                  })
                );
                return {
                  siteWithGeoInfo,
                  grouped
                };
              })
            );
          }
          return of({
            siteWithGeoInfo: [],
            grouped: []
          });
        }),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: value => {
          this.sitesWithGeoInfo = value.siteWithGeoInfo;
          this.sitesGrouped = value.grouped;
          let totalOpened = 0;
          let totalOpening = 0;
          // using forEach instead of reduce to prevent Chrome 80 bug.
          value.grouped.forEach(siteInfo => {
            totalOpened += siteInfo.totalOpened;
            totalOpening += siteInfo.totalOpening;
          });
          this.operationStatus = {
            totalOpened,
            totalOpening
          };
        },
        complete: () => {
        }
      });
    this.enableMapFeature$.pipe(
      switchMap(res => {
        if (res.enable) {
          return this.geoService.getGeoJsonByCountry(res.countryCode);
        }
        return of(null);
      }),
      takeUntil(this.destroyed$)
    ).subscribe(countryGeoJson => this.countryGeoJson = countryGeoJson);
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onMapReady(gmap: google.maps.Map) {
    this.gMap$.next(gmap);
  }

  onZoom(zoomLevel: number) {
    this.zoomLevel$.next(zoomLevel);
  }

  private getCompanyCountryGeo(
    geoCoder: google.maps.Geocoder,
    address = 'Vietnam'
  ): Promise<google.maps.GeocoderResult[]> {
    return new Promise((resolve, reject) => {
      geoCoder.geocode({ address }, (results, status) => {
        if (status === 'OK') {
          resolve(results);
        } else {
          reject(status);
        }
      });
    });
  }

  getHighlightStyle(): google.maps.Data.StyleOptions {
    return {
      strokeColor: '#f33567',
      fillColor: 'none',
      fillOpacity: 0,
      strokeWeight: 2
    };
  }

  getHighlightStyleForCountry(): google.maps.Data.StyleOptions {
    return {
      strokeColor: '#2196f3',
      fillColor: 'none',
      fillOpacity: 0,
      strokeWeight: 2
    };
  }

  highLightProvince(province: string | null) {
    this.selectProvince$.next(province);
  }
}
