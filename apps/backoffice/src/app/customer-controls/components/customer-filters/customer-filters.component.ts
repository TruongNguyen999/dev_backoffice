import {
  Component,
  ContentChild,
  ElementRef,
  EventEmitter,
  Input, OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ICustomerRequest } from '@bepos/models-v1';
import { differenceInYears, subYears } from 'date-fns';
import { isNil } from 'lodash-es';

@Component({
  selector: 'be-customer-filters',
  templateUrl: './customer-filters.component.html',
  styleUrls: ['./customer-filters.component.scss']
})
export class CustomerFiltersComponent implements OnInit, OnChanges {

  @Input() pendingValue: any;

  @Output() requestReport = new EventEmitter<ICustomerRequest>();

  @ContentChild('actionTemplate', { static: true }) actionTemplate: TemplateRef<ElementRef>;

  filterForm: FormGroup;

  constructor(
    private fb: FormBuilder,
  ) { }

  ngOnInit() {
    this.filterForm = this.fb.group({
      searchTerm: '',

      createdRange: null,
      lastVisitRange: null,
      sites: [[]],
      lastBookingRange: null,

      birthdayRange: null,
      ageRange: null,
      numberOfSalesRange: null,
      saleAmountRange: null,
      loyaltyPointRange: null,

      tags: null,

      is_beconnect_user: null,
      marketing_allowed: null,
      active: null,
      genders: null,
      sources: null,
      groups: null,
      area: null,
      booked_locations: null
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if ('pendingValue' in changes) {
      this.patchPendingValue();
    }
  }

  patchPendingValue() {
    if (this.pendingValue) {
      const {
        search_text,
        created_from,
        created_to,
        last_visit_from,
        last_visit_to,
        sites,
        last_booking_from,
        last_booking_to,
        birthday_from,
        birthday_to,
        dob_from,
        dob_to,
        number_of_sales_from,
        number_of_sales_to,
        sale_amount_from,
        sale_amount_to,
        loyalty_points_from,
        loyalty_points_to,
        tags,
        is_beconnect_user,
        marketing_allowed,
        active,
        genders,
        sources,
        groups,
        area,
      } = this.pendingValue;

      const [ birthDayStartDay, birthDayStartMonth ] = birthday_from ? ('' + (birthday_from / 100)).split('.') : [ null, null ];
      const [ birthDayEndDay, birthDayEndMonth ] = birthday_to ? ('' + (birthday_to / 100)).split('.') : [ null, null ];

      const ageFrom = dob_from ? differenceInYears(new Date(), dob_from) : null;
      const ageTo = dob_to ? differenceInYears(new Date(), dob_to) : null;

      this.filterForm.patchValue({
        searchTerm: search_text,

        createdRange: created_from? [ getDate(created_from), getDate(created_to) ] : null,
        lastVisitRange: last_visit_from? [ getDate(last_visit_from), getDate(last_visit_to) ] : null,
        sites,
        lastBookingRange: last_booking_from? [ getDate(last_booking_from), getDate(last_booking_to) ] : null,

        birthdayRange: [+birthDayStartDay, +birthDayStartMonth, +birthDayEndDay, +birthDayEndMonth],
        ageRange: [ ageFrom, ageTo ],
        numberOfSalesRange: [ number_of_sales_from, number_of_sales_to ],
        saleAmountRange: [ sale_amount_from, sale_amount_to ],
        loyaltyPointRange: [ loyalty_points_from, loyalty_points_to ],

        tags,

        is_beconnect_user,
        marketing_allowed,
        active,
        genders,
        sources,
        groups,
        area,
      });
    }
  }

  onSubmit() {
    const request = this.buildCustomerRequest();
    if (this.requestReport) {
      this.requestReport.emit(request);
    }
  }

  buildCustomerRequest(value = this.filterForm.value): ICustomerRequest {
    const {
      searchTerm,
      createdRange,
      lastVisitRange,
      sites,
      lastBookingRange,
      birthdayRange,
      ageRange,
      numberOfSalesRange,
      saleAmountRange,
      loyaltyPointRange,
      tags,
      is_beconnect_user,
      marketing_allowed,
      active,
      genders,
      sources,
      groups,
      area,
      booked_locations
    } = value;

    const [createdFrom, createdTo] = rangeOrDefault(createdRange);
    const [lastVisitFrom, lastVisitTo] = lastVisitRange || [null, null];
    const [lastBookingFrom, lastBookingTo] = lastBookingRange || [null, null];
    const [birthDayStartDay, birthDayStartMonth, birthDayEndDay, birthDayEndMonth]
      = birthdayRange || [null, null, null, null];
    const [ageFrom, ageTo] = ageRange || [null, null];
    const [numberOfSalesFrom, numberOfSalesTo] = numberOfSalesRange || [null, null];
    const [loyaltyPointFrom, loyaltyPointTo] = loyaltyPointRange || [null, null];

    const [saleAmountFrom, saleAmountTo] = saleAmountRange || [null, null];

    const todayDate = new Date();

    return {
      search_text: searchTerm,
      created_from: getTime(createdFrom),
      created_to: getTime(createdTo),
      last_visit_from: getTime(lastVisitFrom),
      last_visit_to: getTime(lastVisitTo),
      sites,
      last_booking_from: getTime(lastBookingFrom),
      last_booking_to: getTime(lastBookingTo),
      birthday_from: birthDayStartDay && birthDayStartMonth ? birthDayStartMonth * 100 + birthDayStartDay : null,
      birthday_to: birthDayEndDay && birthDayEndMonth ? birthDayEndMonth * 100 + birthDayEndDay : null,
      dob_from: ageTo ? getTime(subYears(todayDate, ageTo)) : null,
      dob_to: ageFrom ? getTime(subYears(todayDate, ageFrom)) : null,
      number_of_sales_from: numberOfSalesFrom,
      number_of_sales_to: numberOfSalesTo,
      sale_amount_from: saleAmountFrom,
      sale_amount_to: saleAmountTo,
      loyalty_points_from: loyaltyPointFrom,
      loyalty_points_to: loyaltyPointTo,
      tags: tags && tags.length > 0 ? tags : null,
      is_beconnect_user,
      marketing_allowed,
      active,
      genders,
      sources,
      groups,
      area,
      booked_locations
    } as ICustomerRequest;
  }

}

function rangeOrDefault<T>(value: [T, T], type?): [T, T] | [null, null] {
  return value || [null, null];
}

function getTime(date: Date | null) {
  return date ? date.getTime() : null;
}

function getDate(date: number | null) {
  return !isNil(date) ? new Date(date) : null;
}
