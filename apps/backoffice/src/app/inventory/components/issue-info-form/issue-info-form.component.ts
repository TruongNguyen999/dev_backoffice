import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { STOCK_CATEGORY_TO_I18N_KEY } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'be-issue-info-form',
  templateUrl: './issue-info-form.component.html',
  styleUrls: ['./issue-info-form.component.scss'],
})
export class IssueInfoFormComponent implements OnInit {
  @Input() transaction_category: string;
  @Input() orderInfoForm: FormGroup;
  @Input() loading = false;

  info_purchase = 'inventory.info.issue';

  constructor(private transloco: TranslocoService) {}

  ngOnInit() {
    this.info_purchase =
      'inventory.info.' + STOCK_CATEGORY_TO_I18N_KEY[this.transaction_category];
  }
}
