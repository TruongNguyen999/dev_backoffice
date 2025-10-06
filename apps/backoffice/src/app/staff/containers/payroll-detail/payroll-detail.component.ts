import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import {
  COMMISSION_APPLY_TYPES,
  COMMISSION_CALCULATED_BY,
  COMMISSION_CALCULATION_METHOD,
  IPayroll,
  REVENUE_CALCULATED_ON,
} from '@bepos/models-v1';
import { REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { endOfDay, endOfMonth, startOfDay, startOfMonth } from 'date-fns';
import { get } from 'lodash-es';

@Component({
  selector: 'be-payroll-detail',
  templateUrl: './payroll-detail.component.html',
  styleUrls: ['./payroll-detail.component.scss']
})
export class PayrollDetailComponent implements OnInit, OnChanges {
  COMMISSION_APPLY_TYPES = COMMISSION_APPLY_TYPES;
  COMMISSION_CALCULATION_METHOD = COMMISSION_CALCULATION_METHOD;
  REVENUE_CALCULATED_ON = REVENUE_CALCULATED_ON;
  COMMISSION_CALCULATED_BY = COMMISSION_CALCULATED_BY;
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;


  @Input() isVisible = false;
  @Input() selectedPayroll: IPayroll;
  @Input() selectedPeriod;
  @Output() onCancel = new EventEmitter();

  invoiceForm: FormGroup;

  constructor(
    private fb: FormBuilder,
  ) { }

  ngOnInit() {
    this.invoiceForm = this.fb.group({
      staffCode: null,
      staffName: null,
      jobTitle: null,
      dateRange: [[startOfDay(startOfMonth(new Date())), endOfDay(endOfMonth(new Date()))]],
    });

    this.invoiceForm.disable();
  }

  ngOnChanges(changes: SimpleChanges) {
    if('selectedPayroll' in changes){
      if(!this.invoiceForm) return;
      this.invoiceForm.patchValue({
        staffCode: this.selectedPayroll.code,
        staffName: this.selectedPayroll.full_name,
        jobTitle: this.selectedPayroll.job_title,
      });
    }

    if('selectedPeriod' in changes){
      if(!this.invoiceForm) return;
      this.invoiceForm.patchValue({
        dateRange: this.selectedPeriod,
      });
    }
  }

  handleCancel() {
    this.onCancel.emit();
  }

  getDataByPageIndex(data, index, size) {
    return data.slice((index - 1)* size);
  }

  getApplyType(id: string) {
    return get(this.selectedPayroll, ['plans', id, 'apply_type']);
  }

  getRevenueCalculatedBy(id: string) {
    return get(this.selectedPayroll, ['plans', id, 'revenue_calculated_by']);
  }

}
