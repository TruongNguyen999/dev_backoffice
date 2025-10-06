import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IReconciliation, UserInfo } from '@bepos/models-v1';
import { AppContext } from '@bo/core/services/app-context.service';
import { CashBookService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { Subject } from 'rxjs';
import { finalize, takeUntil, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'be-taking-detail',
  templateUrl: './taking-detail.component.html',
  styleUrls: ['./taking-detail.component.scss']
})
export class TakingDetailComponent implements OnInit, OnDestroy {

  takingInfo: IReconciliation = {} as IReconciliation;
  userInfo: UserInfo = {} as UserInfo;

  isLoading = false;
  isExporting = false;

  private destroyed$ = new Subject<void>();

  constructor(
    private appContext: AppContext,
    private cashBookService: CashBookService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private header: HeaderService
  ) { }

  ngOnInit() {
    this.isLoading = true;
    this.header.title = 'taking-reconciliation';
    this.cashBookService.retrieveTakingDetail(this.buildBodyRequest())
      .pipe(
        withLatestFrom(this.appContext.user$),
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$)
      )
      .subscribe( ([value, info]) => {
        this.takingInfo = value;
        this.userInfo = info;
      });
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  private buildBodyRequest(): { id: string } {
    const snapshot = this.activatedRoute.snapshot;
    const id = snapshot.paramMap.get('id');
    if (!id) {
      this.router.navigateByUrl('/cash-book');
      return ;
    }
    return { id };
  }

}
