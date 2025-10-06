import { Component, OnInit } from '@angular/core';
import { ReportSalesService } from '@bo/shared/services/report-sales.service';

@Component({
  selector: 'be-reports-sale',
  templateUrl: './reports-sale.component.html',
  styleUrls: ['./reports-sale.component.scss'],
  providers: [ReportSalesService]
})
export class ReportsSaleComponent implements OnInit {

  constructor() { }

  ngOnInit() {
  }

}
