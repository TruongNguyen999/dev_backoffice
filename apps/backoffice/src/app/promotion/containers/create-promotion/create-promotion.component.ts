import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Site } from '@bepos/models-v1';
import { ProductService, PromotionService } from '@bo/core/services/data';
import { CustomerGroupSevice } from '@bo/core/services/data/customer-group.service';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import { formatWithCommas, parseThousand } from '@bo/shared/utils/strings';
import { minMaxOptionalValidator } from '@bo/shared/utils/validation';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalRef } from 'ng-zorro-antd/modal';

@Component({
  selector: 'app-create-promotion',
  templateUrl: './create-promotion.component.html',
  styleUrls: ['./create-promotion.component.scss'],
})
export class CreatePromotionComponent implements OnInit {
  formatWithCommas = formatWithCommas;
  parseThousand = parseThousand;
  form: FormGroup;
  siteList: Site[] = [];
  selectedPromotionType: 'free' | 'discount' = 'free'; // default Miễn phí
  discountUnit: '%' | '$' = '%';
  user: any;
  companyId: string;
  employeeId: string;
  @Input() promotionId?: string;
  isLoading = false;
  page = 1; // Trang hiện tại
  pageSize = 10; // Số sản phẩm mỗi trang
  totalProducts = 0; // Tổng số sản phẩm (từ phản hồi API)

  customerGroups: any[] = [];
  orderGroups = [
    { id: 'dine_in', name: 'Dùng tại cửa hàng' },
    { id: 'take_away', name: 'Khách mang đi ' },
    { id: 'delivery', name: 'Giao hàng tận nơi ' },
    { id: 'pick_up', name: 'Nhận tại cửa hàng' },
    { id: 'catering', name: 'Catering' },
  ];
  productList: any[] = [];

  weekDays = [
    { value: 1, label: 'Thứ 2' },
    { value: 2, label: 'Thứ 3' },
    { value: 3, label: 'Thứ 4' },
    { value: 4, label: 'Thứ 5' },
    { value: 5, label: 'Thứ 6' },
    { value: 6, label: 'Thứ 7' },
    { value: 0, label: 'Chủ nhật' },
  ];

  constructor(
    private fb: FormBuilder,
    private modalRef: NzModalRef,
    private message: NzMessageService,
    private siteService: SiteService,
    private productService: ProductService,
    private customerGroupService: CustomerGroupSevice,
    private promotionService: PromotionService,
  ) {}

  ngOnInit(): void {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      this.user = JSON.parse(storedUser);
      this.companyId = this.user.company_id;
      this.employeeId = this.user.employee_id || this.user.id;
    }
    this.form = this.fb.group(
      {
        name: [''],
        notes: [''],
        available_at_all_sites: [true],
        available_at_sites: [[]],

        is_limit_time: [false],
        limit_from_time: [null],
        limit_to_time: [null],

        is_limit_date: [false],
        limit_from_date: [null],
        limit_to_date: [null],

        is_limit_on_day: [false],
        limit_days: [[]],
        discount_value: [0],
        promotion_quantity: [0],
        promotion_item_scope: ['assign'],
        apply_to_group: [false],
        target_groups: [[]],
        apply_to_specific_order_group: [false],
        applied_order_groups: [[]],

        is_limit_order_value: [false],
        limit_min_value: [null],
        limit_max_value: [null],

        when_a_customer: [''],

        is_limit_quantity: [false],
        limit_quantity: [null],
        limit_min_quantity: [null],
        limit_max_quantity: [null],

        promotion_type: ['free'],
        item_scope: ['all'],
        applied_items: [[]],
        excluded_items: [[]],
        reward_applied_items: [[]],
        reward_excluded_items: [[]],
        promotion_form: [''],
        discount_unit: ['%'],
        type: ['manual'],
        active: [true],
      },
      {
        validators: [
          minMaxOptionalValidator('limit_min_quantity', 'limit_max_quantity'),
          minMaxOptionalValidator('limit_min_value', 'limit_max_value'),
        ],
      },
    );
    if (this.promotionId) {
      console.log('id truyền vào findOne :', this.promotionId);
      this.promotionService.findOne(this.promotionId).subscribe(res => {
        console.log('trả về sau khi findOne :', res);
        const promotion = res;
        this.form.patchValue({
          name: promotion.name,
          notes: promotion.note,
          available_at_all_sites: promotion.available_at_all_sites,
          available_at_sites: promotion.available_at_sites || [],
          is_limit_time: promotion.is_limit_time,
          limit_from_time: this.parseTime(promotion.limit_from_time),
          limit_to_time: this.parseTime(promotion.limit_to_time),
          is_limit_date: promotion.is_limit_date,
          limit_from_date: promotion.limit_from_date,
          limit_to_date: promotion.limit_to_date,
          is_limit_on_day: promotion.is_limit_on_day,
          limit_days: (promotion.limit_days || []).map(d => Number(d)),
          is_limit_order_value: promotion.is_limit_order_value,
          limit_min_value: promotion.limit_min_value,
          limit_max_value: promotion.limit_max_value,
          when_a_customer: promotion.when_a_customer,
          is_limit_quantity: promotion.is_limit_quantity,
          limit_quantity: promotion.limit_quantity,
          limit_min_quantity: promotion.limit_min_quantity,
          limit_max_quantity: promotion.limit_max_quantity,
          item_scope: promotion.item_scope,
          applied_items: (promotion.applied_items || []).map(x => x.product_id),
          excluded_items: (promotion.excluded_items || []).map(
            x => x.product_id,
          ),
          promotion_form: promotion.promotion_method,
          promotion_quantity: promotion.reward_item_quantity,
          promotion_item_scope: promotion.reward_condition_scope,
          reward_applied_items: (promotion.reward_condition_items || []).map(
            x => x.product_id,
          ),
          reward_excluded_items: (promotion.reward_exclude_items || []).map(
            x => x.product_id,
          ),
          discount_value: promotion.reward_discount
            ? promotion.reward_discount.value
            : 0,
          discount_unit: promotion.reward_discount
            ? promotion.reward_discount.type
            : '%',
          promotion_type:
            promotion.reward_condition_items &&
            promotion.reward_condition_items.length > 0
              ? promotion.reward_condition_items[0].option
              : 'free',
          apply_to_group: promotion.apply_to_group,
          target_groups: (promotion.target_groups || []).map(x => x.group_id),
          apply_to_specific_order_group:
            promotion.apply_to_specific_order_group,
          applied_order_groups: promotion.applied_order_groups || [],
          active: promotion.active,
        });
      });
    }

    this.loadSites();
    this.loadProductList();
    this.loadCustomerGroupList();
    this.form.get('applied_items') &&
      this.form.get('applied_items').valueChanges.subscribe(() => {
        this.filterSelectedItems();
      });
    this.form.get('excluded_items') &&
      this.form.get('excluded_items').valueChanges.subscribe(() => {
        this.filterSelectedItems();
      });
    this.form.get('reward_applied_items') &&
      this.form.get('reward_applied_items').valueChanges.subscribe(() => {
        this.filterSelectedItems();
      });
    this.form.get('reward_excluded_items') &&
      this.form.get('reward_excluded_items').valueChanges.subscribe(() => {
        this.filterSelectedItems();
      });
  }

  loadSites() {
    const body = {
      limit: 50000, // hoặc tuỳ theo nhu cầu
      page: 1,
      search: '',
    };
    this.siteService.getAllSite(body).subscribe(res => {
      this.siteList = res.data.Sites || [];
    });
  }

  loadProductList() {
    const body = {
      limit: 100000,
      page: 1,
      search: '',
    };

    this.productService.getAll4Sale(body).subscribe(res => {
      this.productList = res.data.Products || [];
    });
  }

  changePage(page: number): void {
    this.page = page; // Cập nhật trang mới
    this.loadProductList(); // Tải lại danh sách sản phẩm cho trang đã chọn
  }
  onProductSelectChange(product: any): void {
    const selectedProducts = this.productList.filter(p => p.checked);
    // Cập nhật giá trị sau khi chọn sản phẩm
    console.log('Danh sách sản phẩm đã chọn:', selectedProducts);
  }
  loadCustomerGroupList() {
    const body = {
      limit: 1000,
      page: 1,
      search: '',
    };

    this.customerGroupService.getAllCustomerGroup(body).subscribe(res => {
      this.customerGroups = res.data.CustomerGroups || [];
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      const allErrors = this.getAllFormErrors();
      if (allErrors && allErrors.length) {
        allErrors.forEach(err => this.message.warning(err));
      } else {
        this.message.warning('Vui lòng điền đầy đủ thông tin bắt buộc');
      }

      return;
    }

    if (this.isLoading) {
      return;
    }

    this.isLoading = true;
    const raw = this.form.value;
    const start = Date.now();
    const formattedTargetGroups = raw.apply_to_group
      ? raw.target_groups.map((id: string) => ({ group_id: id }))
      : null;

    const appliedItems = raw.applied_items.map((id: string) => ({
      product_id: id,
    }));
    const excludedItems = raw.excluded_items.map((id: string) => ({
      product_id: id,
    }));
    const rewardApplied = raw.reward_applied_items.map((id: string) => ({
      product_id: id,
    }));
    const rewardExcluded = raw.reward_excluded_items.map((id: string) => ({
      product_id: id,
    }));
    let rewardDiscount = null;
    if (raw.promotion_form === 'discount') {
      rewardDiscount = {
        value: raw.discount_value,
        type: raw.discount_unit,
      };
    }

    let rewardConditionItems = [];
    let rewardExcludeItems = [];
    if (raw.promotion_form === 'receive') {
      rewardConditionItems = rewardApplied.map((item: any) => ({
        ...item,
        type: raw.discount_unit,
        value: raw.discount_value,
        option: raw.promotion_type,
      }));
      rewardExcludeItems = rewardExcluded;
    }

    const payload: any = {
      name: raw.name,
      available_at_all_sites: raw.available_at_all_sites,
      available_at_sites: raw.available_at_sites,
      can_be_managed_by: this.employeeId,
      is_limit_time: raw.is_limit_time,
      limit_from_time: raw.limit_from_time
        ? this.formatTime(raw.limit_from_time)
        : null,
      limit_to_time: raw.limit_to_time
        ? this.formatTime(raw.limit_to_time)
        : null,
      is_limit_date: raw.is_limit_date,
      limit_from_date: raw.limit_from_date
        ? this.formatDate(raw.limit_from_date)
        : null,
      limit_to_date: raw.limit_to_date
        ? this.formatDate(raw.limit_to_date)
        : null,
      is_limit_on_day: raw.is_limit_on_day,
      limit_days: raw.limit_days,
      is_limit_order_value: raw.is_limit_order_value,
      limit_min_value: raw.limit_min_value,
      limit_max_value: raw.limit_max_value,
      when_a_customer: raw.when_a_customer,
      is_limit_quantity: raw.is_limit_quantity,
      limit_quantity: !raw.is_limit_quantity ? raw.limit_quantity : null,
      limit_min_quantity: raw.is_limit_quantity ? raw.limit_min_quantity : null,
      limit_max_quantity: raw.is_limit_quantity ? raw.limit_max_quantity : null,
      item_scope: raw.item_scope,
      applied_items: raw.item_scope === 'assign' ? appliedItems : null,
      excluded_items: raw.item_scope === 'assign' ? excludedItems : null,
      promotion_method: raw.promotion_form,
      reward_discount: rewardDiscount,
      reward_item_quantity:
        raw.promotion_form === 'receive' ? raw.promotion_quantity : null,
      reward_condition_scope:
        raw.promotion_form === 'receive' ? raw.promotion_item_scope : null,
      reward_condition_items:
        raw.promotion_form === 'receive' ? rewardConditionItems : null,
      reward_exclude_items:
        raw.promotion_form === 'receive' ? rewardExcludeItems : null,
      note: raw.notes,
      target_groups: formattedTargetGroups,
      apply_to_specific_order_group: raw.apply_to_specific_order_group,
      applied_order_groups: raw.applied_order_groups,
      active: raw.active,
      type: raw.type,
      company_id: this.companyId,
      created_by_employee_id: this.employeeId,
      apply_to_group: raw.apply_to_group,
    };
    Object.keys(payload).forEach(
      key => payload[key] === undefined && delete payload[key],
    );

    if (this.promotionId != null) {
      this.promotionService.update(this.promotionId, payload).subscribe({
        next: res => {
          if (res.error == 0) {
            this.isLoading = false;
            this.message.success(
              'Chỉnh sửa chương trình khuyến mãi thành công',
            );
            this.modalRef.close('success');
          } else {
            this.isLoading = false;
            this.message.error(res.msg);
          }
        },
      });
    } else {
      this.promotionService.create(payload).subscribe({
        next: res => {
          if (res.error == 0) {
            this.isLoading = false;
            this.message.success('Tạo chương trình khuyến mãi thành công');
            this.modalRef.close('success');
          } else {
            this.isLoading = false;
            this.message.error(res.msg);
          }
        },
      });
    }
  }
  formatDate(date: Date | string): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d
      .getDate()
      .toString()
      .padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  filterSelectedItems(): void {
    setTimeout(() => {
      const formValue = this.form.value;

      const filterList = (base: string[], exclude: string[]) =>
        base.filter(id => !exclude.includes(id));

      const filteredApplied = filterList(
        formValue.applied_items,
        formValue.excluded_items,
      );
      const filteredExcluded = filterList(
        formValue.excluded_items,
        formValue.applied_items,
      );
      const filteredRewardApplied = filterList(
        formValue.reward_applied_items,
        formValue.reward_excluded_items,
      );
      const filteredRewardExcluded = filterList(
        formValue.reward_excluded_items,
        formValue.reward_applied_items,
      );

      const needPatch =
        JSON.stringify(filteredApplied) !==
          JSON.stringify(formValue.applied_items) ||
        JSON.stringify(filteredExcluded) !==
          JSON.stringify(formValue.excluded_items) ||
        JSON.stringify(filteredRewardApplied) !==
          JSON.stringify(formValue.reward_applied_items) ||
        JSON.stringify(filteredRewardExcluded) !==
          JSON.stringify(formValue.reward_excluded_items);

      if (needPatch) {
        this.form.patchValue(
          {
            applied_items: filteredApplied,
            excluded_items: filteredExcluded,
            reward_applied_items: filteredRewardApplied,
            reward_excluded_items: filteredRewardExcluded,
          },
          { emitEvent: false },
        ); // ⚠️ không kích hoạt lại .valueChanges
      }
    }, 0);
  }

  formatTime(date: Date): string {
    const d = new Date(date);
    const hh = d
      .getHours()
      .toString()
      .padStart(2, '0');
    const mm = d
      .getMinutes()
      .toString()
      .padStart(2, '0');
    const ss = d
      .getSeconds()
      .toString()
      .padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  onPromotionTypeChange(type: 'free' | 'discount') {
    if (type === 'free') {
      this.form.patchValue({
        discount_value: 0,
      });
    }
  }
  parseTime(timeStr: string): Date | null {
    if (!timeStr) return null;
    const [hours, minutes, seconds] = timeStr.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes) || isNaN(seconds)) return null;
    const date = new Date();
    date.setHours(hours, minutes, seconds, 0);
    return date;
  }

  getLimitDaysLabelFromWeekDays(limitDays: number[]): string {
    const weekDayMap = new Map(this.weekDays.map(d => [+d.value, d.label]));

    return limitDays
      .filter(day => weekDayMap.has(day))
      .sort((a, b) => a - b)
      .map(day => weekDayMap.get(day))
      .join(', ');
  }

  getAllFormErrors(): string[] {
    const errors: string[] = [];

    Object.entries(this.form.controls).forEach(([fieldName, control]) => {
      if (control && control.invalid) {
        control.markAsTouched();
        control.updateValueAndValidity();

        const message = this.getFieldError(fieldName);
        if (message) {
          errors.push(message);
        }
      }
    });

    return errors;
  }

  getFieldError(fieldName: string): string {
    const field = this.form.get(fieldName);

    const messages = {
      limit_max_quantity: 'S.lượng tối đa phải lớn hơn S.lượng tối thiểu',
      limit_max_value: 'Giá trị tối đa phải lớn hơn giá trị tối thiểu',
    };

    if (field && field.errors && field.errors[fieldName]) {
      return messages[fieldName] || '';
    }

    return '';
  }

  resetLimitQuantity() {
    this.form.patchValue({
      limit_min_quantity: null,
      limit_max_quantity: null,
    });
  }

  resetLimitValue() {
    this.form.patchValue({
      limit_min_value: null,
      limit_max_value: null,
    });
  }

  get maxQuantityControl() {
    return this.form.get('limit_max_quantity');
  }
  get maxValueControl() {
    return this.form.get('limit_max_value');
  }
}
