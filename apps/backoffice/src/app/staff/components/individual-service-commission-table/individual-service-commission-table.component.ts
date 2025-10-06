import { Component } from '@angular/core';
import { REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { BaseCommissionTable } from '@bo/staff/base-commission-table';

@Component({
  selector: 'be-invidual-service-commission-table',
  templateUrl: './individual-service-commission-table.component.html',
  styleUrls: ['./individual-service-commission-table.component.scss'],
})
export class IndividualServiceCommissionTableComponent extends BaseCommissionTable {
}
