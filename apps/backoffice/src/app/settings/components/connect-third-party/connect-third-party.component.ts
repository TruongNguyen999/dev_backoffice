import { HttpParams } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { ConnectService } from '@bo/core/services/data';
import { zaloConfig } from 'apps/backoffice/src/environments/environment';
import { differenceInDays } from 'date-fns';
import { maxBy } from 'lodash-es';
import { Observable } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';

@Component({
  selector: 'be-connect-third-party',
  templateUrl: './connect-third-party.component.html',
  styleUrls: ['./connect-third-party.component.scss'],
})
export class ConnectThirdPartyComponent implements OnInit {
  rootUrl = location.protocol + '//' + location.host;

  ZALO_INFO = {
    url: 'https://oauth.zaloapp.com/v4/oa/permission',
    redirect_uri: this.rootUrl,
    // redirect_uri: 'https://test2.bepos.io/settings/company',
  };

  connectWidgetForm: FormGroup;

  params = {};
  connectZalo = [];
  tokenFb = {};

  get pageName() {
    return this.connectWidgetForm.get('page_name') as FormControl;
  }

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private connectService: ConnectService,
  ) {}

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

  get linkConnectZalo() {
    return `${this.ZALO_INFO.url}?app_id=${zaloConfig.appId}&redirect_uri=${this.ZALO_INFO.redirect_uri}`;
  }

  ngOnInit() {
    this.connectWidgetForm = this.fb.group({
      pageToken: [null, Validators.required],
    });
    this.ZALO_INFO.redirect_uri = `${this.rootUrl}${this.router.url}`;
    this.params = this.getParamsFromQueryString();
    if (this.params['code']) {
      this.createConnectData();
    } else {
      this.getConnectList();
    }
  }

  createConnectData() {
    if (!this.params['code']) return;

    return this.connectService
      .getZaloAccessToken(
        {
          code: this.params['code'],
          app_id: zaloConfig.appId,
          grant_type: 'authorization_code',
        },
        { secret_key: zaloConfig.secretKey },
      )
      .pipe(
        switchMap(res => {
          if (this.connectZalo.length > 0) {
            return this.connectService.editConnect({
              id: this.getLastConnect(this.connectZalo)['id'],
              token: res.access_token,
              active_time: Date.now(),
              refresh_token: res.refresh_token,
              expired_in: res.expire_in,
            });
          }

          return this.connectService.createConnect({
            token: res.access_token,
            active_time: Date.now(),
            type: 'zalo',
            refresh_token: res.refresh_token,
            expired_in: res.expire_in,
          });
        }),
        switchMap(() => this.connectService.getConnectList()),
      )
      .subscribe(res => {
        for (const key in res) {
          const element = res[key];
          if (element.type === 'zalo') {
            this.connectZalo = [...this.connectZalo, element];
          }
        }
        this.router.navigate([], { queryParams: { 'tab-index': '3' } });
      });
  }

  getConnectList() {
    this.connectService.getConnectList().subscribe(res => {
      for (const key in res) {
        const element = res[key];
        if (element.type === 'zalo') {
          this.connectZalo = [...this.connectZalo, element];
        }
      }
      this.router.navigate([], { queryParams: { 'tab-index': '3' } });
    });
  }

  getLastConnect(connects) {
    const result = maxBy(connects, 'active_time');
    return result;
  }

  countExpireTime() {
    const expireTimeZalo =
      90 -
      differenceInDays(
        new Date(),
        new Date(this.getLastConnect(this.connectZalo)['active_time']),
      );
    return expireTimeZalo;
  }
}
