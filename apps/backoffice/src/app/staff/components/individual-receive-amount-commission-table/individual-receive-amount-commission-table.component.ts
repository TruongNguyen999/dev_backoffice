import { Component, Input } from '@angular/core';
import { COMMISSION_CALCULATION_METHOD } from '@bepos/models-v1';
import { REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { BaseCommissionTable } from '@bo/staff/base-commission-table';

@Component({
  selector: 'be-individual-receive-amount-commission-table',
  templateUrl: './individual-receive-amount-commission-table.component.html',
  styleUrls: ['./individual-receive-amount-commission-table.component.scss'],
})
export class IndividualReceiveAmountCommissionTableComponent extends BaseCommissionTable {
}
