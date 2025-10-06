import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { StaffService } from '@bo/core/services/data/staff.service';
import { HeaderService } from '@bo/core/services/header.service';
import { binaryValueToBoolOrNull } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-create-staff',
  templateUrl: './create-staff.component.html',
  styleUrls: ['./create-staff.component.scss'],
})
export class CreateStaffComponent implements OnInit {
  createStaffForm: FormGroup;
  isLoading = false;

  get id(): string {
    return this.route.snapshot.paramMap.get('id');
  }

  constructor(
    private fb: FormBuilder,
    private location: Location,
    private staffService: StaffService,
    private route: ActivatedRoute,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private headerService: HeaderService,
    private router: Router,
  ) {}

  get commissions() {
    return this.createStaffForm.get('commissions') as FormArray;
  }

  ngOnInit() {
    this.headerService.title = this.id ? 'staff.edit_staff' : 'staff.create';
    this.createStaffForm = this.fb.group({
      avatarUrl: '',
      workingSites: null,
      birthday: '',
      salary: '0',
      staffCode: ['', Validators.required],
      firstName: ['', Validators.required],
      middleName: '',
      lastName: ['', Validators.required],
      email: ['', [
        Validators.required,
        Validators.email
      ]],
      postalCode: '',
      position: '',
      note: '',
      phone: ['', [
        Validators.required,
        Validators.pattern(/^[0-9]{10,11}$/)
      ]],
      address: '',
      city: '',
      state: '',
      isStillWorking: true,
      roles: [],
      commissions: this.fb.array([
        this.fb.group({
          name: '',
          commissionId: null,
        }),
      ]),
    });

    if (this.id) {
      this.getStaffDetail();
    }
  }

  getStaffDetail() {
    this.staffService.getStaffDetail(this.id).subscribe((res: any) => {
      const staff = res && res.data && res.data.Employee;

      if (!staff) {
        console.error('Không tìm thấy thông tin nhân viên.');
        return;
      }

      this.createStaffForm.patchValue({
        middleName: staff.mid_name,
        firstName: staff.first_name,
        lastName: staff.last_name,
        address: staff.address,
        email: staff.email,
        position: staff.position,
        birthday: staff.date_of_birth,
        phone: staff.phone_number,
        avatarUrl: staff.photo_url,
        isStillWorking: binaryValueToBoolOrNull(staff.active),
        //note: staff.notes,
        postalCode: staff.postal_code,
        state: staff.state_province,
        city: staff.city,
        staffCode: staff.code,
        //salary: staff.base_salary || '0',
        //workingSites: bitmapToArray(staff.working_sites),
        workingSites: staff.available_at_sites,
        role: staff.role ? staff.role : null,
        roles: Array.isArray(staff.roles) ? staff.roles : null,
        commissions: [],
      });
      if (staff.auth_id) {
        this.createStaffForm.get('email').disable();
      }

      // if (staff.commission_plans) {
      //   this.commissions.clear();
      //   staff.commission_plans.forEach(element => {
      //     this.commissions.push(this.fb.group({
      //       name: '',
      //       commissionId: element.commission_id || '',
      //       start_date: element.start_date
      //     }));
      //   })
      // }
    });
  }

  onCancel() {
    return this.router.navigate(['/hrm/list']);
  }

  onCreate() {
    const valid = this.createStaffForm.valid;
    const value = this.createStaffForm.value;
    this.createStaffForm.markAllAsTouched();

    if (valid) {
      this.isLoading = true;
      const staff = {
        first_name: value.firstName,
        mid_name: value.middleName,
        last_name: value.lastName,
        code: value.staffCode,
        address: value.address,
        email: value.email,
        position: value.position,
        date_of_birth: +value.birthday || null,
        phone_number: value.phone,
        photo_url: value.avatarUrl || '',
        active: value.isStillWorking ? 1 : 0,
        //notes: value.note,
        postal_code: value.postalCode,
        state_province: value.state,
        city: value.city,
        //base_salary: +value.salary,
        //role: this.id ? value.role : 'staff',
        //available_at_sites: arrayToBitmap(value.workingSites),
        available_at_sites: value.workingSites,
        available_at_all_sites: !(
          value.workingSites && value.workingSites.length > 0
        ),
        // commission_plans: value.commissions ? value.commissions.map(item => {
        //   const cp = {
        //     commission_id: item.commissionId,
        //     start_date: item.start_date || Date.now(),
        //     end_date: null
        //   }
        //   return cp;
        // }) : []
      };

      const payload = this.id ? { id: this.id, ...staff } : staff;

      let serviceCall;
      if (this.id) {
        serviceCall = this.staffService.editStaff(payload);
      } else {
        serviceCall = this.staffService.createStaff(payload);
      }

      serviceCall
        .pipe(
          finalize(() => {
            this.isLoading = false;
          }),
        )
        .subscribe(
          res => {
            if (res && res.msg) {
              this.message.warning(this.transloco.translate(res.msg));
              return;
            }
            if (res && res.data) {
              this.message.success(
                this.transloco.translate(this.id ? 'update_success' : 'create_success'),
              );
            }
            return this.router.navigate(['/hrm/list']);
          },
          e => {
            this.message.error(this.transloco.translate(this.id ? 'update_failed' : 'create_failed'));
          },
        );
      
    }
  }
}
