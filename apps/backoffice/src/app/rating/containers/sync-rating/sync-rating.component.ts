import { DOCUMENT, Location } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ISiteReviewSummary } from '@bepos/models-v1';
import { ReviewService } from '@bo/core/services/data/review.service';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import { GG_CLIENT_ID } from 'apps/backoffice/src/environments/environment';
import { NzMessageService } from 'ng-zorro-antd';
import { filter, finalize, map, switchMap, tap } from 'rxjs/operators';

@Component({
  selector: 'be-sync-rating',
  templateUrl: './sync-rating.component.html',
  styleUrls: ['./sync-rating.component.scss'],
})
export class SyncRatingComponent implements OnInit, OnDestroy {

  isSyncing = false;
  sites: ISiteReviewSummary[] = [];

  constructor(
    @Inject(DOCUMENT) private document: Document,
    private activatedRoute: ActivatedRoute,
    private reviewService: ReviewService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private location: Location,
    private headerService: HeaderService,
  ) {
  }

  ngOnInit() {
    this.headerService.title = 'review.sync_google';
    this.activatedRoute.fragment
      .pipe(
        map(fragment => new URLSearchParams(fragment)),
        map(params => ({
          accessToken: params.get('access_token'),
        })),
        filter(res => !!res.accessToken),
        tap(() => {
          this.isSyncing = true;
        }),
        switchMap(res => this.reviewService.syncReviews({ google_token: res.accessToken })
          .pipe(
            finalize(() => {
              this.isSyncing = false;
            }),
          ),
        ),
      )
      .subscribe(() => {
        this.message.success(this.transloco.translate('rating.sync_google_success'));
        const pathWithoutHash = this.location.path(false);
        this.location.replaceState(pathWithoutHash);
        this.searchSites();
      }, (err) => {
        this.message.error(err.error.message);
      });

    this.searchSites();
  }

  ngOnDestroy(): void {
    this.headerService.title = '';
  }

  searchSites() {
    this.reviewService.search({
      size: 100_000,
    }).subscribe((sites) => {
      this.sites = sites.rows;
    });
  }

  onSignInGoogle() {
    this.document.location.href = 'https://accounts.google.com/o/oauth2/v2/auth' +
      '?include_granted_scopes=true&' +
      'response_type=token&' +
      `redirect_uri=https%3A//${location.host}/rating/sync&` +
      `client_id=${GG_CLIENT_ID}&` +
      'scope=https%3A//www.googleapis.com/auth/business.manage';
  }

}
