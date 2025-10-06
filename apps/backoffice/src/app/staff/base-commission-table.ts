import { Input, OnInit } from '@angular/core';
import { COMMISSION_CALCULATED_BY, COMMISSION_CALCULATION_METHOD } from '@bepos/models-v1';
import { REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { cloneDeep } from 'lodash-es';
import { BehaviorSubject } from 'rxjs';
import { map, startWith } from 'rxjs/operators';

export abstract class BaseCommissionTable implements OnInit {
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  COMMISSION_CALCULATION_METHOD = COMMISSION_CALCULATION_METHOD;
  COMMISSION_CALCULATED_BY = COMMISSION_CALCULATED_BY;

  @Input() dataSet;
  @Input() calculationMethod: COMMISSION_CALCULATION_METHOD;
  @Input() calculationBy: COMMISSION_CALCULATED_BY;

  paginatedData = [];
  pageIndex$ = new BehaviorSubject(1);
  pageSize = 10;

  constructor() {
  }

  ngOnInit() {
    this.pageIndex$.pipe(
      startWith(1),
      map((pageIndex) => {
        return cloneDeep(this.dataSet).slice((pageIndex - 1) * this.pageSize, pageIndex * this.pageSize);
      }),
    ).subscribe(data => {
      this.paginatedData = data;
    });
  }
}
