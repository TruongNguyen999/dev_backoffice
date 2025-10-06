import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
  BeFiltersModule,
  BeGridModule,
  ColComponent,
  DualBoxModule,
  FormRepeaterModule,
} from '@bepos/web-ui';
import {
  GridCellTemplate,
  GridHeaderTemplate,
} from '@bepos/web-ui/lib/be-grid/directives/col.directive';
import { RepeaterContentItemTemplate } from '@bepos/web-ui/lib/form-repeater/directives/repeater.directive';
import { FormRepeaterComponent } from '@bepos/web-ui/lib/form-repeater/form-repeater.component';
import { EmployeeSuggestionComponent } from '@bo/shared/components/filters/employee-suggestion/employee-suggestion.component';
import { SourceReviewDirective } from '@bo/shared/components/filters/select-filter/source-review.directive';
import { TableCellDirective } from '@bo/shared/components/table/directives';
import { TranslocoModule } from '@ngneat/transloco';
import { HighchartsChartModule } from 'highcharts-angular';
import {
  NzBreadCrumbModule,
  NzButtonModule,
  NzCardModule,
  NzCheckboxModule,
  NzDatePickerModule,
  NzEmptyModule,
  NzIconModule,
  NzInputModule,
  NzInputNumberModule,
  NzModalModule,
  NzPaginationModule,
  NzPopoverModule,
  NzSelectModule,
  NzSpinModule,
  NzSwitchModule,
  NzTableModule,
  NzTagModule,
  NzTimePickerModule,
  NzToolTipModule,
  NzTreeSelectModule,
} from 'ng-zorro-antd';
import { BarChartComponent } from './components/bar-chart/bar-chart.component';
import { CurrencyInputComponent } from './components/currency-input/currency-input.component';
import { DatePickerComponent } from './components/date-picker/date-picker.component';
import { ExportComponent } from './components/export/export.component';
import { AsyncSuggestionComponent } from './components/filters/async-suggestion/async-suggestion.component';
import { BookingStatusFilterComponent } from './components/filters/booking-status-filter/booking-status-filter.component';
import { CanTrackStockProductSelectComponent } from './components/filters/can-track-stock-product-select/can-track-stock-product-select.component';
import { CategoryFilterComponent } from './components/filters/category-filter/category-filter.component';
import { CustomerGroupSuggestionComponent } from './components/filters/customer-group-suggestion/customer-group-suggestion.component';
import { CustomerSuggestionComponent } from './components/filters/customer-suggestion/customer-suggestion.component';
import { DateRangeComponent } from './components/filters/date-range/date-range.component';
import { DateTimeComponent } from './components/filters/date-time/date-time.component';
import { DayMonthRangeComponent } from './components/filters/day-month-range/day-month-range.component';
import { EmployeeSelectComponent } from './components/filters/employee-select/employee-select.component';
import { GcCompanySitesDirective } from './components/filters/hierarchy-filter/gc-company-sites.directive';
import { HierarchyFilterComponent } from './components/filters/hierarchy-filter/hierarchy-filter.component';
import { SiteHierarchyV1Directive } from './components/filters/hierarchy-filter/site-hierarchy-v1.directive';
import { NumberRangeComponent } from './components/filters/number-range/number-range.component';
import { PackageStatusComponent } from './components/filters/package-status/package-status.component';
import { PackageSuggestionComponent } from './components/filters/package-suggestion/package-suggestion.component';
import { PaymentMethodsComponent } from './components/filters/payment-methods/payment-methods.component';
import { ProductCategorySuggestionComponent } from './components/filters/product-category-suggestion/product-category-suggestion.component';
import { ProductSelectComponent } from './components/filters/product-select/product-select.component';
import { ProductSuggestionComponent } from './components/filters/product-suggestion/product-suggestion.component';
import { SearchTextFilterComponent } from './components/filters/search-text-filter/search-text-filter.component';
import { ActiveStatusDirective } from './components/filters/select-filter/active-status.directive';
import { ActiveSuppliersDirective } from './components/filters/select-filter/active-suppliers.directive';
import { AdjustmentReasonsDirective } from './components/filters/select-filter/adjustment-reasons.directive';
import { ApiLogsTypesDirective } from './components/filters/select-filter/api-logs-types.directive';
import { BookingStatusDirective } from './components/filters/select-filter/booking-status.directive';
import { BookingTimeCancelDirective } from './components/filters/select-filter/booking-time-cancel.directive';
import { BookingTimeNoMoreThanDirective } from './components/filters/select-filter/booking-time-no-more-than.directive';
import { BookingTimeUpToDirective } from './components/filters/select-filter/booking-time-up-to.directive';
import { BooleansDirective } from './components/filters/select-filter/booleans.directive';
import { CalculatedCommissionUnitsDirective } from './components/filters/select-filter/calculated-commission-units.directive';
import { CalculatedRevenueByDirective } from './components/filters/select-filter/calculated-revenue-by.directive';
import { CampaignTypesDirective } from './components/filters/select-filter/campaign-types.directive';
import { CashBookTypesDirective } from './components/filters/select-filter/cash-book-types.directive';
import { CashMovementTypesDirective } from './components/filters/select-filter/cash-movement-types.directive';
import { CategoriesWithMixedDirective } from './components/filters/select-filter/categories-with-mixed.directive';
import { CategoriesDirective } from './components/filters/select-filter/categories.directive';
import { CountriesDirective } from './components/filters/select-filter/countries.directive';
import { CrmActivitiesDirective } from './components/filters/select-filter/crm-activities.directive';
import { CrmActivityDurationsDirective } from './components/filters/select-filter/crm-activity-durations.directive';
import { CrmActivityOutComesDirective } from './components/filters/select-filter/crm-activity-out-comes.directive';
import { CustomerGroupsV2Directive } from './components/filters/select-filter/customer-groups-v2.directive';
import { CustomerGroupsDirective } from './components/filters/select-filter/customer-groups.directive';
import { CustomerSourcesV2Directive } from './components/filters/select-filter/customer-source-v2.directive';
import { CustomerSourcesDirective } from './components/filters/select-filter/customer-source.directive';
import { DayDirective } from './components/filters/select-filter/day.directive';
import { GcActionsDirective } from './components/filters/select-filter/gc-actions.directive';
import { GcIssuerDirective } from './components/filters/select-filter/gc-issuer.directive';
import { GenderDirective } from './components/filters/select-filter/gender.directive';
import { InventoryAdjustmentStatusDirective } from './components/filters/select-filter/inventory-adjustment-status.directive';
import { InventoryStatusDirective } from './components/filters/select-filter/inventory-status.directive';
import { LanguageDirective } from './components/filters/select-filter/language.directive';
import { MarketingChannelDirective } from './components/filters/select-filter/marketing-channel.directive';
import { MarketingTypeDirective } from './components/filters/select-filter/marketing-type.directive';
import { MenuSourceDirective } from './components/filters/select-filter/menu-source.directive';
import { NewsCategoriesDirective } from './components/filters/select-filter/news-categories.directive';
import { NewsTemplateDirective } from './components/filters/select-filter/news-template.directive';
import { OnlineOrderStatusDirective } from './components/filters/select-filter/online-order-status.directive';
import { OrderStatusDirective } from './components/filters/select-filter/order-status.directive';
import { OrderTypesDirective } from './components/filters/select-filter/order-types.directive';
import { PeriodTypeDirective } from './components/filters/select-filter/period-type.directive';
import { PrintLabelTypeDirective } from './components/filters/select-filter/print-label-type.directive';
import { ProductTypesDirective } from './components/filters/select-filter/product-types.directive';
import { ReceiveGroupDirective } from './components/filters/select-filter/receive-group.directive';
import { SaleStatusDirective } from './components/filters/select-filter/sale-status.directive';
import { SelectFilterComponent } from './components/filters/select-filter/select-filter.component';
import { SourceOrderDirective } from './components/filters/select-filter/source-order.directive';
import { StaffActivityActionsDirective } from './components/filters/select-filter/staff-activity-actions.directive';
import { StaffActivityEntitiesDirective } from './components/filters/select-filter/staff-activity-entities.directive';
import { StockActionsDirective } from './components/filters/select-filter/stock-actions.directive';
import { SuppliersDirective } from './components/filters/select-filter/suppliers.directive';
import { SurveyQuestionsDirective } from './components/filters/select-filter/survey-questions.directive';
import { ThemeDirective } from './components/filters/select-filter/theme.directive';
import { TimeUnitDirective } from './components/filters/select-filter/time-unit.directive';
import { TriggerOptionsDirective } from './components/filters/select-filter/trigger-options.directive';
import { TrueBooleansDirective } from './components/filters/select-filter/true-booleans.directive';
import { VoucherSourcesDirective } from './components/filters/select-filter/voucher-sources.directive';
import { VoucherStatusDirective } from './components/filters/select-filter/voucher-status.directive';
import { VoucherTypesDirective } from './components/filters/select-filter/voucher-types.directive';
import { SiteFilterComponent } from './components/filters/site-filter/site-filter.component';
import { WarehouseFilterComponent } from './components/filters/warehouse-filter/warehouse-filter.component';
import { SiteHierarchyFilterComponent } from './components/filters/site-hierarchy-filter/site-hierarchy-filter.component';
import { AdjustmentsDirective } from './components/filters/suggestion-filter/adjustments.directive';
import { BookableProductsDirective } from './components/filters/suggestion-filter/bookable-products.directive';
import { CommissionsDirective } from './components/filters/suggestion-filter/commissions.directive';
import { CrmChannelsDirective } from './components/filters/suggestion-filter/crm-channels.directive';
import { CrmNextActionsDirective } from './components/filters/suggestion-filter/crm-next-actions.directive';
import { CustomersDirective } from './components/filters/suggestion-filter/customers.directive';
import { DisplayListDirective } from './components/filters/suggestion-filter/display-list.directive';
import { EmployeesDirective } from './components/filters/suggestion-filter/employees.directive';
import { FacebookPagesDirective } from './components/filters/suggestion-filter/facebook-pages.directive';
import { FunctionNamesDirective } from './components/filters/suggestion-filter/function-names.directive';
import { MenuDirective } from './components/filters/suggestion-filter/menu.directive';
import { ModifiersDirective } from './components/filters/suggestion-filter/modifiers.directive';
import { OptionGroupsDirective } from './components/filters/suggestion-filter/option-groups.directive';
import { ProductsDirective } from './components/filters/suggestion-filter/products.directive';
import { RoleDirective } from './components/filters/suggestion-filter/role.directive';
import { ServicesDirective } from './components/filters/suggestion-filter/services.directive';
import { SuggestionFilterComponent } from './components/filters/suggestion-filter/suggestion-filter.component';
import { TagsListDirective } from './components/filters/suggestion-filter/tags-list.directive';
import { TagsDirective } from './components/filters/suggestion-filter/tags.directive';
import { TransactionTypeDirective } from './components/filters/suggestion-filter/transaction-type.directive';
import { SwitchFilterComponent } from './components/filters/switch-filter/switch-filter.component';
import { TimeRangeComponent } from './components/filters/time-range/time-range.component';
import { VoidedReturnItemSelectComponent } from './components/filters/voided-return-item-select/voided-return-item-select.component';
import { WeekPickerComponent } from './components/filters/week-picker/week-picker.component';
import { HighchartsComponent } from './components/highcharts/highcharts.component';
import { NoDataComponent } from './components/no-data/no-data.component';
import { NumberInputComponent } from './components/number-input/number-input.component';
import { PercentInputComponent } from './components/percent-input/percent-input.component';
import { PhotoComponent } from './components/photo/photo.component';
import { PieChartComponent } from './components/pie-chart/pie-chart.component';
import { ProfileImageComponent } from './components/profile-image/profile-image.component';
import { BeFlatTableComponent } from './components/table-v2/be-flat-table/be-flat-table.component';
import { BeNestedTableComponent } from './components/table-v2/be-nested-table/be-nested-table.component';
import {
  ChildColTemplate,
  ParentColTemplate,
} from './components/table-v2/be-nested-table/be-nested-table.directive';
import { BeTableConfigComponent } from './components/table-v2/be-table-config/be-table-config.component';
import { FlatTableComponent } from './components/table/flat-table/flat-table.component';
import { NestedTableContainerComponent } from './components/table/nested-table-container/nested-table-container.component';
import { NestedTableComponent } from './components/table/nested-table/nested-table.component';
import { RenderCellComponent } from './components/table/render-cell/render-cell.component';
import { TableConfigurationComponent } from './components/table/table-configuration/table-configuration.component';
import { TableContainerComponent } from './components/table/table-container/table-container.component';
import { TreeTableComponent } from './components/table/tree-table/tree-table.component';
import { TextAreaComponent } from './components/text-area/text-area.component';
import { TextInputComponent } from './components/text-input/text-input.component';
import { CoreNestedTableComponent } from './containers/core-nested-table/core-nested-table.component';
import { CoreTableComponent } from './containers/core-table/core-table.component';
import { FormatDistancePipe } from './pipes/format-distance.pipe';
import { FormatDurationPipe } from './pipes/format-duration.pipe';
import { I18nCurrencyPipe } from './pipes/i18n-currency.pipe';
import { I18nDatePipe } from './pipes/i18n-date.pipe';
import { I18nDecimalPipe } from './pipes/i18n-decimal.pipe';
import { SourceOrderTypesDirective } from './components/filters/select-filter/source-order-types.directive';
import { SuggestedProductsDirective } from './components/filters/select-filter/suggested-products.directive';
import { SafeHtmlPipe } from '../settings/pipes/safe-html.pipe';
import { SafeUrlPipe } from './pipes/safe-url.pipe';
import { ZaloTemplateDirective } from './components/filters/suggestion-filter/zalo-template.directive';
import { ModulesDirective } from './components/filters/select-filter/modules.directive';
import { PermissionsDirective } from './components/filters/select-filter/permissions.directive';
import { Products4SaleDirective } from './components/filters/suggestion-filter/products4sale.directive';
import { BrandsDirective } from './components/filters/select-filter/brands.directive';
import { TaxsDirective } from './components/filters/select-filter/taxs.directive';
import { ProductAttributesDirective } from './components/filters/select-filter/product-attributes.directive';
import { FullImageUrlPipe } from './pipes/image-url.pipe';
import { PriceListsDirective } from './components/filters/select-filter/price-list.directive';
import { WarehousesDirective } from './components/filters/select-filter/warehouses.directive';
import { ThousandSeparatorDirective } from './directive/thousand-separator.directive';
import { NumberOnlyDirective } from './components/number-input/format/number-only.directive';
import { IndustryProductGroupStatusesDirective } from './components/filters/select-filter/industry-product-group-statuses.directive';
import { BusinessFieldDirective } from './components/filters/select-filter/business-field.directive';

const EXPORT_PIPES = [
  I18nCurrencyPipe,
  I18nDecimalPipe,
  FormatDistancePipe,
  I18nDatePipe,
  FormatDurationPipe,
  SafeHtmlPipe,
  SafeUrlPipe,
  FullImageUrlPipe,
];

const EXPORT_COMPS = [
  PieChartComponent,
  BarChartComponent,
  FlatTableComponent,
  TableContainerComponent,
  SiteFilterComponent,
  WarehouseFilterComponent,
  DateRangeComponent,
  HierarchyFilterComponent,
  HighchartsComponent,
  CoreTableComponent,
  CategoryFilterComponent,
  TableConfigurationComponent,
  NumberRangeComponent,
  DayMonthRangeComponent,
  TreeTableComponent,
  AsyncSuggestionComponent,
  ProductSuggestionComponent,
  ProductCategorySuggestionComponent,
  CustomerGroupSuggestionComponent,
  BookingStatusFilterComponent,
  EmployeeSuggestionComponent,
  DayMonthRangeComponent,
  ExportComponent,
  NoDataComponent,
  RenderCellComponent,
  TimeRangeComponent,
  ProfileImageComponent,
  TimeRangeComponent,
  SwitchFilterComponent,
  PackageStatusComponent,
  CustomerSuggestionComponent,
  PackageSuggestionComponent,
  VoidedReturnItemSelectComponent,
  PaymentMethodsComponent,
  TextInputComponent,
  NumberInputComponent,
  TextAreaComponent,
  DateTimeComponent,
  SelectFilterComponent,
  CoreNestedTableComponent,
  NestedTableComponent,
  NestedTableContainerComponent,
  ProductSelectComponent,
  EmployeeSelectComponent,
  SuggestionFilterComponent,
  DatePickerComponent,
  PhotoComponent,
  CurrencyInputComponent,
  WeekPickerComponent,
  SiteHierarchyFilterComponent,
  BeNestedTableComponent,
  BeFlatTableComponent,
  BeTableConfigComponent,
  PercentInputComponent,
  CanTrackStockProductSelectComponent,
  SearchTextFilterComponent,
];

const EXPORT_DIRECTIVES = [
  TableCellDirective,
  SiteHierarchyV1Directive,
  GcCompanySitesDirective,
  GcActionsDirective,
  GcIssuerDirective,
  SaleStatusDirective,
  ReceiveGroupDirective,
  AdjustmentsDirective,
  BooleansDirective,
  StaffActivityActionsDirective,
  StaffActivityEntitiesDirective,
  EmployeesDirective,
  SuppliersDirective,
  InventoryStatusDirective,
  PeriodTypeDirective,
  VoucherSourcesDirective,
  VoucherTypesDirective,
  VoucherStatusDirective,
  CategoriesDirective,
  TrueBooleansDirective,
  CashBookTypesDirective,
  CashMovementTypesDirective,
  CustomersDirective,
  CustomerGroupsDirective,
  CustomerSourcesDirective,
  ProductsDirective,
  Products4SaleDirective,
  StockActionsDirective,
  GenderDirective,
  PrintLabelTypeDirective,
  PrintLabelTypeDirective,
  ServicesDirective,
  BookingStatusDirective,
  BookableProductsDirective,
  CategoriesWithMixedDirective,
  CrmActivityDurationsDirective,
  CrmActivityOutComesDirective,
  CrmActivitiesDirective,
  CrmNextActionsDirective,
  CrmChannelsDirective,
  CountriesDirective,
  TagsDirective,
  TagsListDirective,
  MarketingTypeDirective,
  MarketingChannelDirective,
  DisplayListDirective,
  SurveyQuestionsDirective,
  CustomerGroupsV2Directive,
  CustomerSourcesV2Directive,
  BookingTimeUpToDirective,
  BookingTimeCancelDirective,
  BookingTimeNoMoreThanDirective,
  ThemeDirective,
  LanguageDirective,
  OnlineOrderStatusDirective,
  SourceOrderDirective,
  OrderStatusDirective,
  NewsTemplateDirective,
  NewsCategoriesDirective,
  ActiveSuppliersDirective,
  CampaignTypesDirective,
  TriggerOptionsDirective,
  RoleDirective,
  SourceReviewDirective,
  ParentColTemplate,
  ChildColTemplate,
  ActiveStatusDirective,
  ProductTypesDirective,
  ModulesDirective,
  PermissionsDirective,
  TimeUnitDirective,
  CalculatedCommissionUnitsDirective,
  CalculatedRevenueByDirective,
  CommissionsDirective,
  TransactionTypeDirective,
  FunctionNamesDirective,
  ApiLogsTypesDirective,
  FacebookPagesDirective,
  InventoryAdjustmentStatusDirective,
  AdjustmentReasonsDirective,
  OrderTypesDirective,
  DayDirective,
  OptionGroupsDirective,
  ModifiersDirective,
  MenuSourceDirective,
  MenuDirective,
  SourceOrderTypesDirective,
  SuggestedProductsDirective,
  ZaloTemplateDirective,
  BrandsDirective,
  TaxsDirective,
  ProductAttributesDirective,
  PriceListsDirective,
  WarehousesDirective,
  ThousandSeparatorDirective,
  NumberOnlyDirective,
  IndustryProductGroupStatusesDirective,
  BusinessFieldDirective
];

const EXPORT_WEB_UI_COMPS = [
  ColComponent,
  GridCellTemplate,
  GridHeaderTemplate,
  FormRepeaterComponent,
  RepeaterContentItemTemplate,
];

@NgModule({
  declarations: [...EXPORT_PIPES, ...EXPORT_COMPS, ...EXPORT_DIRECTIVES],
  imports: [
    CommonModule,
    NzBreadCrumbModule,
    NzEmptyModule,
    HighchartsChartModule,
    NzTableModule,
    NzSelectModule,
    ReactiveFormsModule,
    TranslocoModule,
    NzDatePickerModule,
    NzButtonModule,
    NzIconModule,
    NzModalModule,
    DualBoxModule,
    NzTreeSelectModule,
    RouterModule,
    NzInputNumberModule,
    FormsModule,
    NzPopoverModule,
    NzTimePickerModule,
    NzSwitchModule,
    NzCheckboxModule,
    NzToolTipModule,
    NzCardModule,
    NzInputModule,
    NzSpinModule,
    NzTagModule,
    BeGridModule,
    BeFiltersModule,
    FormRepeaterModule,
    NzPaginationModule,
  ],
  exports: [
    NzBreadCrumbModule,
    ...EXPORT_PIPES,
    ...EXPORT_COMPS,
    ...EXPORT_DIRECTIVES,
    ...EXPORT_WEB_UI_COMPS,
  ],
  entryComponents: [TableConfigurationComponent],
})
export class SharedModule { }
