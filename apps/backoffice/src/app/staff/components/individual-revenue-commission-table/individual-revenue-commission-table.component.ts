import { Component, Input, OnInit } from '@angular/core';
import { BaseCommissionTable } from '@bo/staff/base-commission-table';

@Component({
  selector: 'be-individual-revenue-commission-table',
  templateUrl: './individual-revenue-commission-table.component.html',
  styleUrls: ['./individual-revenue-commission-table.component.scss']
})
export class IndividualRevenueCommissionTableComponent extends BaseCommissionTable{
  @Input() revenue;
}
