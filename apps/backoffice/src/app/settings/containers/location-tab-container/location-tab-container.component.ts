import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SiteService } from '@bo/core/services/data';
import { of } from 'rxjs';
import { catchError, finalize, map } from 'rxjs/operators';

@Component({
  selector: 'be-location-tab-container',
  templateUrl: './location-tab-container.component.html',
  styleUrls: ['./location-tab-container.component.scss'],
})
export class LocationTabContainerComponent implements OnInit {
  isLoading: boolean = false;
  errorMessage: string = "";
  site;

  get id() {
    return this.activatedRoute.snapshot.paramMap.get('id');
  }

  constructor(
    private siteService: SiteService,
    private activatedRoute: ActivatedRoute,
  ) {
  }

  ngOnInit() {
    this.isLoading = true;
    this.siteService.getSiteDetail(this.id).pipe(
      map(response => {
        if (response.error !== 0) {
          throw new Error(response.msg || 'Lỗi khi lấy chi tiết site');
        }
        return response.data.Site;
      }),
      catchError(err => {
        console.error('Lỗi khi lấy site:', err);
        this.errorMessage = 'Không thể tải dữ liệu địa điểm.';
        return of(null);
      }),
      finalize(() => {
        this.isLoading = false;
      })
    ).subscribe(siteGroup => {
      this.site = siteGroup;
    });
  }

}
