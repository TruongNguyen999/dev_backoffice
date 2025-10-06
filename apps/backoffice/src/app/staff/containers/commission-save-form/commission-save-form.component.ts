import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  COMMISSION_APPLY_TYPES,
  COMMISSION_CALCULATED_BY,
  COMMISSION_CALCULATION_METHOD,
  ICommission,
  PRODUCT_TYPE,
  REVENUE_CALCULATED_ON,
} from '@bepos/models-v1';
import { Language } from '@bo/core/constants/languages';
import { StaffService } from '@bo/core/services/data/staff.service';
import { HeaderService } from '@bo/core/services/header.service';
import { updateValidators } from '@bo/core/utils';
import { binaryValueToBoolOrNull, boolToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { cloneDeep, groupBy } from 'lodash-es';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize, startWith, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'be-commission-save-form',
  templateUrl: './commission-save-form.component.html',
  styleUrls: ['./commission-save-form.component.scss'],
})
export class CommissionSaveFormComponent implements OnInit {
  COMMISSION_APPLY_TYPES = COMMISSION_APPLY_TYPES;
  COMMISSION_CALCULATION_METHOD = COMMISSION_CALCULATION_METHOD;
  REVENUE_CALCULATED_ON = REVENUE_CALCULATED_ON;
  COMMISSION_CALCULATED_BY = COMMISSION_CALCULATED_BY;

  commissionForm: FormGroup;
  isSubmit = false;
  isGettingDetail = false;
  commissionDetail;

  defaultCommissionLevel = this.fb.group({
    commissionAmount: [null, Validators.required],
    serviceId: null,
    siteId: null,
    targetAmount: [null, Validators.required],
  });

  defaultPerLocationCommissionLevel = this.fb.group({
    siteId: [null, Validators.required],
    levels: this.fb.array([cloneDeep(this.defaultCommissionLevel)]),
  });

  defaultCategoryCommissionLevel = this.fb.group({
    commissionAmount: 0,
    serviceId: null,
    type: 'category',
  });

  defaultProductCommissionLevel = this.fb.group({
    commissionAmount: 0,
    serviceId: null,
    type: 'product',
  });

  defaultServiceCommissionLevel = this.fb.group({
    commissionAmount: 0,
    serviceId: null,
    type: 'service',
  });

  defaultPackageCommissionLevel = this.fb.group({
    commissionAmount: 0,
    serviceId: null,
    type: 'package',
  });

  defaultComboCommissionLevel = this.fb.group({
    commissionAmount: 0,
    serviceId: null,
    type: 'combo',
  });

  get id(): string {
    return this.route.snapshot.paramMap.get('id');
  }

  get calculatedOnSalary() {
    return this.commissionForm.get('calculatedOnSalary');
  }

  get commissionName() {
    return this.commissionForm.get('name');
  }

  get commissionCalculatedBy() {
    return this.commissionForm.get('calculatedBy');
  }

  get calculationMethod() {
    return this.commissionForm.get('calculationMethod');
  }

  get commissionApplyType() {
    return this.commissionForm.get('applyType');
  }

  get commissionLevels() {
    return this.commissionForm.get('commissionLevels') as FormArray;
  }

  get categoryCommissionLevel() {
    return this.commissionForm.get('categoryCommissionLevel') as FormArray;
  }

  get comboCommissionLevel() {
    return this.commissionForm.get('comboCommissionLevel') as FormArray;
  }

  get packageCommissionLevel() {
    return this.commissionForm.get('packageCommissionLevel') as FormArray;
  }

  get productCommissionLevel() {
    return this.commissionForm.get('productCommissionLevel') as FormArray;
  }

  get serviceCommissionLevel() {
    return this.commissionForm.get('serviceCommissionLevel') as FormArray;
  }

  get revenueCalculatedOn() {
    return this.commissionForm.get('revenueCalculatedOn');
  }

  get applyOnCategories() {
    return this.commissionForm.get('applyOnCategories');
  }

  get applyOnCombos() {
    return this.commissionForm.get('applyOnCombos');
  }

  get applyOnPackages() {
    return this.commissionForm.get('applyOnPackages');
  }

  get applyOnProducts() {
    return this.commissionForm.get('applyOnProducts');
  }

  get applyOnServices() {
    return this.commissionForm.get('applyOnServices');
  }

  get perLocationCommissionLevels() {
    return this.commissionForm.get('perLocationCommissionLevels') as FormArray;
  }

  commissionLevelInstruction() {
    if (this.commissionApplyType.value === COMMISSION_APPLY_TYPES.REVENUE || this.commissionApplyType.value === COMMISSION_APPLY_TYPES.RECEIVED_AMOUNT) {
      const target = this.transloco.getActiveLang() === Language.English
        ? `${this.transloco.translate('staff.' + this.revenueCalculatedOn.value).toLowerCase()} ${this.transloco.translate('staff.' + this.commissionApplyType.value).toLowerCase()}`
        : `${this.transloco.translate('staff.' + this.commissionApplyType.value).toLowerCase()} ${this.transloco.translate('staff.' + this.revenueCalculatedOn.value).toLowerCase()}`;
      return `${this.transloco.translate('staff.of')} ${target} ${this.transloco.translate('staff.if')} ${target} ${this.transloco.translate('staff.above')}`;
    }
    return '';
  }

  constructor(
    private fb: FormBuilder,
    private transloco: TranslocoService,
    private staffService: StaffService,
    private route: ActivatedRoute,
    private message: NzMessageService,
    private headerService: HeaderService,
    private location: Location,
  ) {
  }

  ngOnInit() {
    this.headerService.title = this.id ? 'staff.edit_commission' : 'staff.create_commission';
    this.createCommissionForm();

    if (this.id) {
      this.isGettingDetail = true;
      this.staffService.getCommissionDetail(this.id)
        .pipe(
          finalize(() => {
            this.isGettingDetail = false;
          }),
        )
        .subscribe(
          (commission) => {
            this.commissionDetail = commission;
            this.patchCommissionToForm(commission);
          },
        );
    }

    this.calculatedOnSalary.valueChanges
      .pipe(
        withLatestFrom(this.calculationMethod.valueChanges.pipe(startWith(this.calculationMethod.value))),
      )
      .subscribe(
        ([isOnSalary, method]) => {
          if (method === COMMISSION_CALCULATION_METHOD.GROSS && !isOnSalary) {
            this.calculationMethod.setValue(COMMISSION_CALCULATION_METHOD.STRAIGHT);
          }
          if (method === COMMISSION_CALCULATION_METHOD.STRAIGHT && isOnSalary) {
            this.calculationMethod.setValue(COMMISSION_CALCULATION_METHOD.GROSS);
          }
        },
      );

    this.watchApplyTypeChange();
    this.watchRevenueCalculatedOn();
    this.watchControlsToDisableControl([
      {
        watchControl: this.applyOnCategories,
        disableControl: this.categoryCommissionLevel,
      },
      {
        watchControl: this.applyOnCombos,
        disableControl: this.comboCommissionLevel,
      },
      {
        watchControl: this.applyOnPackages,
        disableControl: this.packageCommissionLevel,
      },
      {
        watchControl: this.applyOnProducts,
        disableControl: this.productCommissionLevel,
      },
      {
        watchControl: this.applyOnServices,
        disableControl: this.serviceCommissionLevel,
      },
    ]);
  }

  addCommissionLevelValidators() {
    this.commissionLevels.controls.forEach(control => {
      updateValidators(control, [
        {
          name: 'commissionAmount',
          type: 'add',
          validator: Validators.required,
        }, {
          name: 'targetAmount',
          type: 'add',
          validator: Validators.required,
        },
      ]);
    });
  }

  clearCommissionLevelsValidators() {
    updateValidators(this.commissionForm, [{
      name: 'commissionLevels',
      type: 'clear',
    }]);
    this.commissionLevels.controls.forEach(control => {
      updateValidators(control, [
        {
          name: 'commissionAmount',
          type: 'clear',
        }, {
          name: 'targetAmount',
          type: 'clear',
        },
      ]);
    });
  }

  clearPerLocationCommissionLevelsValidators() {
    this.perLocationCommissionLevels.controls.forEach(control => {
      updateValidators(control, [
        {
          name: 'siteId',
          type: 'clear',
        },
      ]);
      (control.get('levels') as FormArray).controls.forEach(levelControl => {
        updateValidators(levelControl, [
          {
            name: 'commissionAmount',
            type: 'clear',
          }, {
            name: 'targetAmount',
            type: 'clear',
          },
        ]);
      });
    });
  }

  addPerLocationCommissionLevelsValidators() {
    this.perLocationCommissionLevels.controls.forEach(control => {
      updateValidators(control, [
        {
          name: 'siteId',
          type: 'add',
          validator: Validators.required,
        },
      ]);
      (control.get('levels') as FormArray).controls.forEach(levelControl => {
        updateValidators(levelControl, [
          {
            name: 'commissionAmount',
            type: 'add',
            validator: Validators.required,
          }, {
            name: 'targetAmount',
            type: 'add',
            validator: Validators.required,
          },
        ]);
      });
    });
  }

  watchApplyTypeChange() {
    this.commissionApplyType.valueChanges.pipe(
      startWith(COMMISSION_APPLY_TYPES.NONE),
    ).subscribe(
      (applyType) => {
        if (applyType === COMMISSION_APPLY_TYPES.SERVICE) {
          this.calculatedOnSalary.patchValue(false);
          this.calculatedOnSalary.disable({ emitEvent: false });
          this.clearCommissionLevelsValidators();
          this.clearPerLocationCommissionLevelsValidators();
        } else {
          this.revenueCalculatedOn.patchValue(this.revenueCalculatedOn.value);
          this.calculatedOnSalary.enable({ emitEvent: false });
        }
      },
    );
  }

  watchRevenueCalculatedOn() {
    this.revenueCalculatedOn.valueChanges.pipe(
      startWith(REVENUE_CALCULATED_ON.INDIVIDUAL),
    ).subscribe(calculatedOn => {
      if (calculatedOn === REVENUE_CALCULATED_ON.SINGLE_LOCATION) {
        this.clearCommissionLevelsValidators();
        this.addPerLocationCommissionLevelsValidators();
      } else {
        this.addCommissionLevelValidators();
        this.clearPerLocationCommissionLevelsValidators();
      }
    });
  }

  watchControlsToDisableControl(params: { watchControl: AbstractControl, disableControl: AbstractControl }[]) {
    params.forEach(control => {
      control.watchControl.valueChanges.pipe(
        startWith(control.watchControl.value),
      ).subscribe((value) => {
        if (!value) {
          control.disableControl.disable();
        } else {
          control.disableControl.enable();
        }
      });
    });
  }

  patchCommissionToForm(commission: ICommission) {
    this.commissionForm.patchValue({
      name: commission.name,
      applyType: commission.apply_type,
      calculatedOnSalary: binaryValueToBoolOrNull(commission.calculated_on_salary),
      calculatedBy: commission.calculation_by,
      revenueCalculatedOn: commission.revenue_calculated_by,
      calculationMethod: commission.calculation_method,
      applyOnCategories: binaryValueToBoolOrNull(commission.apply_on_categories),
      applyOnCombos: binaryValueToBoolOrNull(commission.apply_on_combos),
      applyOnPackages: binaryValueToBoolOrNull(commission.apply_on_packages),
      applyOnProducts: binaryValueToBoolOrNull(commission.apply_on_products),
      applyOnServices: binaryValueToBoolOrNull(commission.apply_on_services),
    });

    if (commission.apply_type !== COMMISSION_APPLY_TYPES.SERVICE) {
      if (commission.revenue_calculated_by === REVENUE_CALCULATED_ON.SINGLE_LOCATION) {
        this.perLocationCommissionLevels.clear();
        Object.entries(groupBy(commission.commission_levels, (i) => i.site_id)).forEach(([siteId, levels]) => {
          this.perLocationCommissionLevels.push(this.fb.group({
              siteId,
              levels: this.fb.array(levels.map(i => this.fb.group({
                commissionAmount: i.commission_amount,
                serviceId: i.service_id,
                siteId: i.site_id,
                targetAmount: i.target_amount,
              }))),
            }),
          );
        });
      } else {
        this.commissionLevels.clear();
        commission.commission_levels.forEach(i => {
          this.commissionLevels.push(this.fb.group({
            commissionAmount: i.commission_amount,
            serviceId: i.service_id,
            siteId: i.site_id,
            targetAmount: i.target_amount,
          }));
        });
      }
    }

    if (commission.apply_type === COMMISSION_APPLY_TYPES.SERVICE) {
      this.categoryCommissionLevel.clear();
      this.comboCommissionLevel.clear();
      this.serviceCommissionLevel.clear();
      this.productCommissionLevel.clear();
      this.packageCommissionLevel.clear();

      commission.commission_levels.forEach(i => {
        switch (i.type) {
          case 'category':

            this.categoryCommissionLevel.push(this.fb.group({
              commissionAmount: i.commission_amount,
              serviceId: i.service_id,
              type: i.type,
            }));
            break;
          case PRODUCT_TYPE.COMBO:
            this.comboCommissionLevel.push(this.fb.group({
              commissionAmount: i.commission_amount,
              serviceId: i.service_id,
              type: i.type,
            }));
            break;
          case PRODUCT_TYPE.SERVICE:
            this.serviceCommissionLevel.push(this.fb.group({
              commissionAmount: i.commission_amount,
              serviceId: i.service_id,
              type: i.type,
            }));
            break;
          case PRODUCT_TYPE.PRODUCT:
            this.productCommissionLevel.push(this.fb.group({
              commissionAmount: i.commission_amount,
              serviceId: i.service_id,
              type: i.type,
            }));
            break;
          case PRODUCT_TYPE.PACKAGE:
            this.packageCommissionLevel.push(this.fb.group({
              commissionAmount: i.commission_amount,
              serviceId: i.service_id,
              type: i.type,
            }));
            break;
        }
      });
    }
  }

  createCommissionForm() {
    this.commissionForm = this.fb.group({
      name: [null, Validators.required],
      applyType: COMMISSION_APPLY_TYPES.NONE,
      calculatedOnSalary: false,
      calculatedBy: COMMISSION_CALCULATED_BY.AMOUNT,
      revenueCalculatedOn: REVENUE_CALCULATED_ON.INDIVIDUAL,
      calculationMethod: COMMISSION_CALCULATION_METHOD.STRAIGHT,

      commissionLevels: this.fb.array([], Validators.required),

      perLocationCommissionLevels: this.fb.array([cloneDeep(this.defaultPerLocationCommissionLevel)], Validators.required),

      applyOnCategories: false,
      categoryCommissionLevel: this.fb.array([cloneDeep(this.defaultCategoryCommissionLevel)]),

      applyOnCombos: false,
      comboCommissionLevel: this.fb.array([cloneDeep(this.defaultComboCommissionLevel)]),

      applyOnPackages: false,
      packageCommissionLevel: this.fb.array([cloneDeep(this.defaultPackageCommissionLevel)]),

      applyOnProducts: false,
      productCommissionLevel: this.fb.array([cloneDeep(this.defaultProductCommissionLevel)]),

      applyOnServices: false,
      serviceCommissionLevel: this.fb.array([cloneDeep(this.defaultServiceCommissionLevel)]),
    });
  }

  onSubmit() {
    this.commissionForm.markAllAsTouched();
    const valid = this.commissionForm.valid;
    if (!valid) return;

    this.isSubmit = true;
    const formValue = this.commissionForm.value;

    let commissionLevels = [];
    if (formValue.applyType === COMMISSION_APPLY_TYPES.SERVICE) {
      commissionLevels = [
        ...(formValue.categoryCommissionLevel || []),
        ...(formValue.comboCommissionLevel || []),
        ...(formValue.packageCommissionLevel || []),
        ...(formValue.productCommissionLevel || []),
        ...(formValue.serviceCommissionLevel || []),
      ].map(i => ({
        commission_amount: i.commissionAmount || 0,
        service_id: i.serviceId,
        target_amount: 0,
        type: i.type,
      }));
    } else {
      if (formValue.revenueCalculatedOn === REVENUE_CALCULATED_ON.SINGLE_LOCATION) {
        commissionLevels = formValue.perLocationCommissionLevels.reduce((acc, cur) => {
          const levels = cur.levels.map(l => ({
            commission_amount: l.commissionAmount || 0,
            target_amount: l.targetAmount || 0,
            site_id: cur.siteId,
            type: formValue.applyType,
          }));
          return [...acc, ...levels];
        }, []);
      } else {
        commissionLevels = formValue.commissionLevels.map(level => ({
          commission_amount: level.commissionAmount || 0,
          site_id: level.siteId,
          target_amount: level.targetAmount || 0,
          type: formValue.applyType,
        }));
      }
    }

    const params: ICommission = {
      apply_on_categories: boolToNumber(formValue.applyOnCategories),
      apply_on_combos: boolToNumber(formValue.applyOnCombos),
      apply_on_packages: boolToNumber(formValue.applyOnPackages),
      apply_on_products: boolToNumber(formValue.applyOnProducts),
      apply_on_services: boolToNumber(formValue.applyOnServices),
      apply_type: formValue.applyType,
      calculated_on_salary: boolToNumber(formValue.calculatedOnSalary),
      calculation_by: formValue.calculatedBy,
      calculation_method: formValue.calculationMethod,
      revenue_calculated_by: formValue.revenueCalculatedOn,
      name: formValue.name,
      origin_id: (this.commissionDetail && this.commissionDetail.origin_id) || this.id || '',
      commission_levels: commissionLevels,
    };

    const request$ = this.id
      ? this.staffService.updateCommission({ id: this.id, ...params })
      : this.staffService.createCommission(params);

    request$.pipe(
      finalize(() => {
        this.isSubmit = false;
      }),
    ).subscribe((v) => {
        this.message.success(this.transloco.translate('update_success'));
        this.location.back();
      },
      (e) => {
        this.message.error(this.transloco.translate('update_failed'));
      });

  }

}
