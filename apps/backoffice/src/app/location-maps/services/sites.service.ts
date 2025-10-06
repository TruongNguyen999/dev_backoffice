import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { OPERATION_STATUS, Site } from '@bepos/models-v1';
import { slug } from '@bo/shared/utils/strings';
import { groupBy } from 'lodash-es';
import { map } from 'rxjs/operators';

function calculateOperationStatus(values: Site[]) {
  let totalOpened = 0;
  let totalOpening = 0;
  for (const value of values) {
    if (value.operation_status === OPERATION_STATUS.OPENING) {
      totalOpening++;
    } else {
      totalOpened++;
    }
  }
  return { totalOpened, totalOpening };
}

export interface GroupedSiteInfo {
  province: string | null;
  sites: Site[];
  totalOpened: number;
  totalOpening: number;
}

@Injectable({
  providedIn: 'root'
})
export class SitesService {
  constructor(private http: HttpClient) {
  }

  getSitesWithGeoInfo() {
    return this.http.get<Site[]>('/site_maps/api/sites/working-sites-geo-location/v1').pipe(
      map(sites => {
        const unknownLocations: Site[] = [];
        const data: Site[] = [];
        sites = sites || [];
        for (const site of sites) {
          if (site.location && site.location.province) {
            data.push(site);
          } else {
            unknownLocations.push(site);
          }
        }
        const dataGrouped = groupBy(data, 'location.province');
        let listByProvince: GroupedSiteInfo[] = Object.entries(dataGrouped).map(([key, values]) => {
          const { totalOpened, totalOpening } = calculateOperationStatus(values);
          return {
            province: key,
            sites: values,
            totalOpened,
            totalOpening
          };
        });
        listByProvince = listByProvince.sort(
          (a, b) => {
            const aProvince = slug(a.province);
            const bProvince = slug(b.province);
            if (aProvince < bProvince) {
              return -1;
            }
            if (aProvince > bProvince) {
              return 1;
            }
            // names must be equal
            return 0;
          }
        );
        const operationStatus = calculateOperationStatus(unknownLocations);
        const unknownLocationGrouped: GroupedSiteInfo = {
          province: null,
          sites: unknownLocations,
          totalOpened: operationStatus.totalOpened,
          totalOpening: operationStatus.totalOpening
        };
        if (unknownLocations.length > 0) {
          listByProvince.push(unknownLocationGrouped);
        }
        return listByProvince;
      }));
  }

  getOptions() {
    return this.http.get<any>('/sites/options').pipe(
      map(response => {
        if (response.error !== 0) {
          return [];
        }
        return response.data;
      }));
  }
}
