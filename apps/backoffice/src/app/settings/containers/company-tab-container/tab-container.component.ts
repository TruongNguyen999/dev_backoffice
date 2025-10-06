import { Component, OnDestroy, OnInit } from '@angular/core';
import { HeaderService } from '@bo/core/services/header.service';
import { HttpParams } from '@angular/common/http';

@Component({
  selector: 'be-tab-container',
  templateUrl: './tab-container.component.html',
  styleUrls: ['./tab-container.component.scss'],
})
export class TabContainerComponent implements OnInit, OnDestroy {

  constructor(
    private header: HeaderService
  ) {
  }
  tabIndex = 0;

  getParamsFromQueryString() {
    let url = window.location.href;
    if (!url.includes('?') && url.includes('#')) url = url.replace('#', '?#');
    if (!url.includes('?')) return {};

    const httpParams = new HttpParams({ fromString: url.split('?')[1] });
    return httpParams.keys().reduce(
      (acc, key) => ({
        ...acc,
        [key]: httpParams.get(key),
      }),
      {},
    );
  }
  params = {};

  ngOnInit() {
    this.header.title = 'settings.company';
    this.params = this.getParamsFromQueryString();
    if (this.params["access_token"] || this.params["tab-index"] === "3" || this.params["#access_token"]) {
      this.tabIndex = 2;
    }
  }

  ngOnDestroy() {
    this.header.title = '';
  }

}
