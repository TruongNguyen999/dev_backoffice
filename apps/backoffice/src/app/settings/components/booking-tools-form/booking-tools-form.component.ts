import { Component, OnInit } from '@angular/core';
import { AngularFireStorage } from '@angular/fire/storage';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { onlineBookingThemes } from '@bepos/models-v1';
import { AppContext } from '@bo/core/services/app-context.service';
import { AppointmentService } from '@bo/core/services/data/appointment.service';
import { generatePushId } from '@bo/core/utils';
import { binaryValueToBoolOrNull, boolToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { forEach } from 'lodash-es';
import { NzMessageService, UploadFile } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-booking-tools-form',
  templateUrl: './booking-tools-form.component.html',
  styleUrls: ['./booking-tools-form.component.scss'],
})
export class BookingToolsFormComponent implements OnInit {

  constructor(
    private fb: FormBuilder,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private appointmentService: AppointmentService,
    private appContext: AppContext,
    private storage: AngularFireStorage,
  ) {
  }

  get theme(): FormControl {
    return this.bookingForm.get('theme') as FormControl;
  }

  get bannerList(): FormArray {
    return this.bookingForm.get('bannerList') as FormArray;
  }

  get appreciationImage(): FormControl {
    return this.bookingForm.get('appreciationImage') as FormControl;
  }

  get activeBannerControls(): AbstractControl[] {
    return this.bannerList.controls.filter(i => !i.value.deleted);
  }

  defaultFormValue = {
    bookingUpto: 0.5,
    bookingNoMoreThan: 1,
    cancelUpto: 2,
    policy: '',
    isAllowSelectStaff: false,
    facebookLink: '',
    instaLink: '',
    websiteLink: '',
    youtubeLink: '',
    appreciation: '',
    theme: 'default',
    isRequireAddress: false,
    bannerList: [],
    appreciationImage: '',
  };

  bookingForm: FormGroup;
  themeColor = '#fc287a';
  isUploading = false;
  isSubmitting = false;

  ngOnInit() {
    this.bookingForm = this.fb.group({
      ...this.defaultFormValue,
      bannerList: this.fb.array([]),
    });

    this.theme.valueChanges.subscribe((value) => this.themeColor = onlineBookingThemes.find(theme => theme.key === value).color);
    this.getSetting();
  }

  getSetting() {
    this.appointmentService.getSetting().subscribe((data) => {
      this.bookingForm.patchValue({
        bookingUpto: data.bookUpTo || this.defaultFormValue.bookingUpto,
        bookingNoMoreThan: data.bookingNoMoreThan || this.defaultFormValue.bookingNoMoreThan,
        cancelUpto: data.cancelUpTo || this.defaultFormValue.cancelUpto,
        policy: data.notes || this.defaultFormValue.policy,
        isAllowSelectStaff: binaryValueToBoolOrNull(data.allowClientSelectStaff),
        facebookLink: data.info && data.info.facebook ? data.info.facebook : this.defaultFormValue.facebookLink,
        instaLink: data.info && data.info.instagram ? data.info.instagram : this.defaultFormValue.instaLink,
        websiteLink: data.info && data.info.website ? data.info.website : this.defaultFormValue.websiteLink,
        youtubeLink: data.info && data.info.youtube ? data.info.youtube : this.defaultFormValue.youtubeLink,
        appreciation: data.info && data.info.thankyou ? data.info.thankyou : this.defaultFormValue.appreciation,
        theme: data.theme || this.defaultFormValue.theme,
        isRequireAddress: binaryValueToBoolOrNull(data.requiredAddress),
        appreciationImage: data.appreciationImage || this.defaultFormValue.appreciationImage,
      });

      forEach(data.bannerList || this.defaultFormValue.bannerList, (item) => this.bannerList.push(this.fb.group({
        ...item,
        active: binaryValueToBoolOrNull(item.active),
        deleted: binaryValueToBoolOrNull(item.deleted),
      })));
    });
  }

  onSubmit() {
    this.isSubmitting = true;

    const data = this.bookingForm.value;
    this.appointmentService.saveSetting({
      ...data,
      isAllowSelectStaff: boolToNumber(data.isAllowSelectStaff),
      isRequireAddress: boolToNumber(data.isRequireAddress),
      bannerList: data.bannerList.map(item => ({
        ...item,
        url: item.photo_url,
        active: boolToNumber(item.active),
        deleted: boolToNumber(item.deleted),
      })),
    }).pipe(
      finalize(() => this.isSubmitting = false),
    ).subscribe(() => {
      this.message.success(this.transloco.translate('update_success'));
    }, () => {
      this.message.error(this.transloco.translate('error.save_failed'));
    });
  }

  beforeUploadBookingImage = (file: UploadFile) => {
    this.onChangeBookingImages(file);
    return false;
  }

  beforeUploadAppreciationImage = (file: UploadFile) => {
    this.onChangeAppreciationImage(file);
    return false;
  }

  onChangeAppreciationImage = async (file) => {
    const { url } = await this.uploadImage(file);
    this.appreciationImage.patchValue(url);
  }

  onChangeBookingImages = async (file) => {
    const { url, id } = await this.uploadImage(file);
    this.bannerList.push(this.fb.group({ photo_url: url, active: true, deleted: false, id }));
  }

  uploadImage = async (file: UploadFile) => {
    this.isUploading = true;
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      this.message.error(this.transloco.translate('image.error.lessThan2M'));
      this.isUploading = false;
      return;
    }

    const id = generatePushId();
    const ref = this.storage.ref(`companies/${this.appContext.user.company_id}/images/${id}`);

    const snapshot = await ref.put(file);
    const url = await snapshot.ref.getDownloadURL();

    this.isUploading = false;

    return {
      url, id,
    };
  }

  onDeleteAppreciationImage() {
    this.appreciationImage.patchValue('');
  }

  onDeleteBanner(id) {
    const index = this.bannerList.value.findIndex(i => i.id === id);
    this.bannerList.at(index).patchValue({
      deleted: true,
    });
  }
}
