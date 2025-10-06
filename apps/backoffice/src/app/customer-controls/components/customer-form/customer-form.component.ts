import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { TAG_GROUPS } from '@bepos/models-v1';
import { ICustomerRequest } from '@bo/core/models/crm';
import { StorageKey, StorageService } from '@bo/core/services';
import { AppContext } from '@bo/core/services/app-context.service';
import { CrmService } from '@bo/core/services/data';
import { generatePushId } from '@bo/core/utils';
import { callingCodes } from '@bo/customer-form/data/callingCodes';
import { TranslocoService } from '@ngneat/transloco';
import { endOfToday } from 'date-fns';
import murmur from 'murmurhash-js';
import { NzMessageService } from 'ng-zorro-antd';
import { forkJoin } from 'rxjs';
import { finalize, switchMap } from 'rxjs/operators';

@Component({
  selector: 'be-customer-form',
  templateUrl: './customer-form.component.html',
  styleUrls: ['./customer-form.component.scss'],
})
export class CustomerFormComponent implements OnInit {
  photoPreviewUrl: string | ArrayBuffer | null = null;

  @Input() set customer(v: ICustomerRequest) {
    this._customer = v;
    if (v && this.formGroup) {
      this.patchValue(v);
    }
  }

  get customer() {
    return this._customer;
  }

  get first_name() {
    return this.formGroup.get('first_name') as FormControl;
  }

  get last_name() {
    return this.formGroup.get('last_name') as FormControl;
  }

  get email() {
    return this.formGroup.get('email') as FormControl;
  }

  constructor(
    private fb: FormBuilder,
    private crmService: CrmService,
    private storage: StorageService,
    private appContext: AppContext,
    private message: NzMessageService,
    private transloco: TranslocoService,
  ) {}

  @Input() visible = false;
  private _customer: ICustomerRequest;

  @Output() beOnOk = new EventEmitter<any>();
  @Output() beOnClose = new EventEmitter();

  tagGroups = [TAG_GROUPS.CUSTOMER];

  formGroup: FormGroup;

  isLoading = false;

  disabledDate = (date: Date) => {
    if (!date) {
      return false;
    }

    return !(date <= endOfToday());
  };

  ngOnInit() {
    this.createFormGroup();
    this.generateCustomerCode();
    if (this.customer) {
      this.patchValue(this.customer);
    }
  }
  onPhotoSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      const reader = new FileReader();
      reader.onload = () => {
        this.photoPreviewUrl = reader.result; // base64 preview
      };
      reader.readAsDataURL(file);

      // Lưu tạm file vào form để gửi khi submit
      this.formGroup.patchValue({ photo_file: file });
    }
  }

  onSubmit() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const params: ICustomerRequest = this.formGroup.getRawValue();
    console.log('🔼 Dữ liệu truyền vào API (params):', params); // <-- LOG DỮ LIỆU TRUYỀN VÀO

    this.isLoading = true;

    forkJoin([this.storage.get(StorageKey.CacheOptions), this.appContext.user$])
      .pipe(
        switchMap(([cache, user]) => {
          let formattedPhone = '';
          if (params.mobile_phone) {
            const phone = (params.mobile_phone || '').toString().trim();
            const callingCode = (
              callingCodes[user.country_code] || ''
            ).toUpperCase();
            formattedPhone = `+${callingCode
              .toString()
              .concat(phone && phone[0] === '0' ? phone.slice(1) : phone)}`;
          }

          return this.crmService.saveCustomer({
            ...params,
            formatted_phone_number: formattedPhone,
            loyalty_enabled: params.loyalty_enabled ? 1 : 0,
            active: 'true',
            // dob: params.dob ? new Date(params.dob).getTime() : null,
            tag_names:
              params.tags && params.tags.length
                ? params.tags.map(tag => cache[tag] || '')
                : [],
            customer_code: params.customer_code
              ? params.customer_code.toString()
              : null,
          });
        }),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe(
        response => {
          console.log('✅ Kết quả trả về từ API:', response);
          if (this.beOnOk) {
            this.beOnOk.emit(response);
          }
          this.onClose();
        },
        error => {
          console.log('❌ Lỗi trả về từ API:', error);
          this.message.error(
            this.transloco.translate(error.error.message || 'update_failed'),
          );
        },
      );
  }

  onClose() {
    if (!this.customer) {
      this.resetForm();
    }
    if (this.beOnClose) {
      this.beOnClose.emit();
    }
  }

  generateCustomerCode() {
    this.appContext.user$.subscribe(user => {
      const id = generatePushId();
      const customerCode = murmur.murmur3(id, user.uid);

      this.formGroup.patchValue({
        customer_code: customerCode,
      });
    });
  }

  private createFormGroup() {
    this.formGroup = this.fb.group({
      id: null,

      loyalty_enabled: 1,
      loyalty_points: 0,
      photo_url: null,

      first_name: ['', Validators.required],
      mid_name: '',
      last_name: ['', Validators.required],

      dob: null,
      gender: null,
      mobile_phone: null,

      email: ['', Validators.email],
      company_name: '',
      group_id: null,

      suburb: '',
      city: '',
      state: '',
      postcode: '',
      country_code: 'VN',
      street_address: '',

      customer_code: '',
      tags: null,
      source_id: null,

      notes: '',
      active: 'true',

      // extra_1: null,
      // extra_2: null,
      // extra_3: null,
      // extra_4: null,
      // extra_5: null,
      // extra_6: null,
      // extra_7: null,
      // extra_8: null,
      // extra_9: null,
      // extra_10: null,
    });
  }

  private resetForm() {
    this.appContext.user$.subscribe(user => {
      const id = generatePushId();
      const customerCode = murmur.murmur3(id, user.uid);

      this.formGroup.patchValue({
        id: null,

        loyalty_enabled: 1,
        loyalty_points: 0,
        photo_url: null,

        first_name: '',
        mid_name: '',
        last_name: '',

        dob: null,
        gender: null,
        mobile_phone: null,

        email: '',
        company_name: '',
        group_id: null,

        suburb: '',
        city: '',
        state: '',
        postcode: '',
        country_code: 'VN',
        street_address: '',

        customer_code: customerCode,
        tags: null,
        source_id: null,

        notes: '',
        active: 'true',

        // extra_1: null,
        // extra_2: null,
        // extra_3: null,
        // extra_4: null,
        // extra_5: null,
        // extra_6: null,
        // extra_7: null,
        // extra_8: null,
        // extra_9: null,
        // extra_10: null,
      });
    });
  }

  private patchValue(v: ICustomerRequest) {
    this.formGroup.patchValue({
      id: v.id,

      loyalty_enabled: +v.loyalty_enabled,
      loyalty_points: +v.loyalty_points,
      photo_url: v.photo_url,

      first_name: v.first_name,
      mid_name: v.mid_name,
      last_name: v.last_name,

      // dob: v.dob ? new Date(+v.dob) : null,
      gender: v.gender,
      mobile_phone: v.mobile_phone,

      email: v.email,
      company_name: v.company_name,
      group_id: v.group_id,

      suburb: v.suburb,
      city: v.city,
      state: v.state,
      postcode: v.postcode,
      country_code: v.country_code,
      street_address: v.street_address,

      customer_code: v.customer_code,
      tags: v.tags,
      source_id: v.source_id,

      notes: v.notes,
      active: 'true',

      // extra_1: v.extra_1,
      // extra_2: v.extra_2,
      // extra_3: v.extra_3,
      // extra_4: v.extra_4,
      // extra_5: v.extra_5,
      // extra_6: v.extra_6,
      // extra_7: v.extra_7,
      // extra_8: v.extra_8,
      // extra_9: v.extra_9,
      // extra_10: v.extra_10,
    });
  }
}
