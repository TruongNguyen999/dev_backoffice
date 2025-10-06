import { Component, Input, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { AppContext } from '@bo/core/services/app-context.service';
import { SiteService } from '@bo/core/services/data';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Component({
  selector: 'be-site-filter',
  templateUrl: './site-filter.component.html',
  styleUrls: ['./site-filter.component.scss']
})
export class SiteFilterComponent implements OnInit {

  @Input() control: FormControl;
  @Input() hasLabel = true;
  @Input() multiple = false;
  siteOptions$: Observable<{ key: string, label: string }[]>;

  constructor(
    private appContext: AppContext,
    private siteService: SiteService,
  ) {
    this.siteOptions$ = this.appContext.companyId$.pipe(
      switchMap(companyId => this.siteService.getSitesByCompany(companyId)),
      map(sites => sites.map(site => ({ key: site.id, label: site.name }))),
    );
  }

  ngOnInit() {
  }

}
