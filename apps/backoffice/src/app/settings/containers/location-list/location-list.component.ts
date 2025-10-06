import { Component, OnDestroy, OnInit } from '@angular/core';
import { AppContext } from '@bo/core/services/app-context.service';
import { SiteService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-location-list',
  templateUrl: './location-list.component.html',
  styleUrls: ['./location-list.component.scss'],
})
export class LocationListComponent implements OnInit, OnDestroy {

  isLoading = false;
  allSites = [];

  constructor(
    private appContext: AppContext,
    private headerService: HeaderService,
    private siteService: SiteService,
  ) {
  }

  ngOnInit() {
    this.headerService.title = 'settings.location';
    this.isLoading = true;
    this.siteService.getAllSite({
      page: 1,
      size: 100_000,
      include_inactive: true,
      ignore_accessibility: true,
    }).pipe(
      finalize(() => {
        this.isLoading = false;
      }),
    ).subscribe((response) => {
      this.allSites = response.data.Sites || [];
    });
  }

  ngOnDestroy() {
    this.headerService.title = '';
  }

}
