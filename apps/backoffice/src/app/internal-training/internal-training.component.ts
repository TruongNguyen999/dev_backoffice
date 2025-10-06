import { Component, OnDestroy, OnInit } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AppContext } from '@bo/core/services/app-context.service';
import { HeaderService } from '@bo/core/services/header.service';
import { get } from 'lodash-es';

@Component({
  selector: 'be-internal-training',
  templateUrl: './internal-training.component.html',
  styleUrls: ['./internal-training.component.scss'],
})
export class InternalTrainingComponent implements OnInit, OnDestroy {

  url: SafeUrl | null;

  constructor(
    public context: AppContext,
    private sanitizer: DomSanitizer,
    private headerService: HeaderService,
  ) {
  }

  ngOnInit() {
    this.headerService.title = 'internal_training.title';
    this.context.user$.subscribe((user) => {
      const url = get(user, 'company_settings.internal_training.url');
      this.url = url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
    });
  }

  ngOnDestroy() {
    this.headerService.title = ''
  }
}
