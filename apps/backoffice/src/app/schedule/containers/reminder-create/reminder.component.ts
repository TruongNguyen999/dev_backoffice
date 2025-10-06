import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { BookingService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { ImageService } from '@bo/core/services/image.service';
import { updateValidators } from '@bo/core/utils';
import { boolToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { EditorComponent } from '@tinymce/tinymce-angular';
import { cloneDeep } from 'lodash-es';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

enum CHANNELS {
  EMAIL = 'email',
  IN_APP = 'inapp',
  SMS = 'sms'
}

@Component({
  selector: 'be-reminder',
  templateUrl: './reminder.component.html',
  styleUrls: ['./reminder.component.scss'],
})
export class ReminderComponent implements OnInit, OnDestroy {

  CHANNELS = CHANNELS;
  isSubmitting = false;
  reminderForm: FormGroup;

  defaultTimeShiftValue = this.fb.group({
    time: 1,
    unit: 'day',
  });

  keysSupport = ['customer_first_name', 'customer_last_name', 'customer_mid_name', 'booking_no', 'booking_time', 'company_name', 'site_name'];

  editorConfig = {
    height: 400,
    base_url: '/tinymce',
    suffix: '.min',
    plugins: 'paste image link table wordcount imagetools emoticons',
    menubar: 'file edit view insert format tools',
    image_uploadtab: true,
    images_upload_handler: async (data, success, failure) => {
      const response = await this.imageService.uploadImage(data.blob());
      if (response.err) {
        failure(response.err);
      } else {
        success(response.url);
      }
    },
    images_upload_url: '',
  };

  @ViewChild('emailEditor', { static: true }) emailEditor: EditorComponent;

  get times() {
    return this.reminderForm.get('times') as FormArray;
  }

  get isRemindEnable() {
    return this.reminderForm.get('enable');
  }

  get channel() {
    return this.reminderForm.get('channel');
  }

  get emailEnabled() {
    return this.reminderForm.get('emailEnabled');
  }

  get emailSubject() {
    return this.reminderForm.get('emailSubject');
  }

  get emailContent() {
    return this.reminderForm.get('emailContent');
  }

  get inAppEnable() {
    return this.reminderForm.get('inAppEnable');
  }

  get inAppMessageTitle() {
    return this.reminderForm.get('inAppMessageTitle');
  }

  get inAppMessageContent() {
    return this.reminderForm.get('inAppMessageContent');
  }

  get smsEnable() {
    return this.reminderForm.get('smsEnable');
  }

  get smsContent() {
    return this.reminderForm.get('smsContent');
  }

  constructor(
    private fb: FormBuilder,
    public imageService: ImageService,
    private headerService: HeaderService,
    private bookingService: BookingService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private location: Location,
    private router: Router,
  ) {
  }

  ngOnInit() {
    this.headerService.title = 'schedule.reminder_create';
    this.reminderForm = this.fb.group({
      enable: true,
      name: '',
      sites: [[], Validators.required],
      times: this.fb.array([cloneDeep(this.defaultTimeShiftValue)], [Validators.required]),
      channel: CHANNELS.IN_APP,
      emailEnabled: false,
      emailSubject: [null],
      emailContent: [''],

      inAppEnable: true,
      inAppMessageTitle: [null, Validators.maxLength(100)],
      inAppMessageContent: [null, Validators.maxLength(100)],

      smsEnable: false,
      smsContent: [null],
    });

    this.configValidator();
  }

  configValidator() {
    this.emailEnabled.valueChanges.subscribe(isEnable => {
      if (isEnable) {
        updateValidators(this.reminderForm, [
          {
            name: 'emailSubject',
            type: 'add',
            validator: Validators.maxLength(100),
          },
          {
            name: 'emailContent',
            type: 'add',
            validator: Validators.maxLength(3000),
          }]);
      } else {
        updateValidators(this.reminderForm, [
          {
            name: 'emailSubject',
            type: 'clear',
          },
          {
            name: 'emailContent',
            type: 'clear',
          }]);
      }
    });

    this.inAppEnable.valueChanges.subscribe(isEnable => {
      if (isEnable) {
        updateValidators(this.reminderForm, [
          {
            name: 'inAppMessageTitle',
            type: 'add',
            validator: Validators.maxLength(100),
          },
          {
            name: 'inAppMessageContent',
            type: 'add',
            validator: Validators.maxLength(100),
          }]);
      } else {
        updateValidators(this.reminderForm, [
          {
            name: 'inAppMessageTitle',
            type: 'clear',
          },
          {
            name: 'inAppMessageContent',
            type: 'clear',
          }]);
      }
    });

    this.smsEnable.valueChanges.subscribe(isEnable => {
      if (isEnable) {
        updateValidators(this.reminderForm, [{
          name: 'smsContent',
          type: 'add',
          validator: Validators.maxLength(80),
        }]);
      } else {
        updateValidators(this.reminderForm, [{
          name: 'smsContent',
          type: 'clear',
        }]);
      }
    });
  }

  ngOnDestroy() {
    this.headerService.title = '';
  }

  onEmailChannelKeyPress(key: String, emailEditor: EditorComponent) {
    emailEditor.editor.insertContent(` ${key}`);
  }

  onInAppChannelKeyPress(key, cursorPosition) {
    if (cursorPosition) {
      const [start, end] = [this.inAppMessageContent.value.slice(0, cursorPosition), this.inAppMessageContent.value.slice(cursorPosition, this.inAppMessageContent.value.length)];
      this.inAppMessageContent.patchValue(`${start}${key} ${end}`.trim());
    } else {
      this.inAppMessageContent.patchValue(`${this.inAppMessageContent.value || ''} ${key}`.trim());
    }
  }

  onSmsChannelKeyPress(key, cursorPosition) {
    if (cursorPosition) {
      const [start, end] = [this.smsContent.value.slice(0, cursorPosition), this.smsContent.value.slice(cursorPosition, this.smsContent.value.length)];
      this.smsContent.patchValue(`${start}${key} ${end}`.trim());
    } else {
      this.smsContent.patchValue(`${this.smsContent.value || ''} ${key}`.trim());
    }
  }

  onSubmit() {
    this.reminderForm.markAllAsTouched();
    const valid = this.reminderForm.valid;
    const formValue = this.reminderForm.value;

    if (!valid && formValue.enable) return;

    this.isSubmitting = true;
    this.bookingService.createReminder({
      sites: formValue.sites,
      name: formValue.name,
      time_shifts: formValue.times.map(t => ({ type: t.unit, duration: t.time })),
      active: boolToNumber(formValue.enable),
      email_content: formValue.emailContent,
      email_enabled: boolToNumber(formValue.emailEnabled),
      email_subject: formValue.emailSubject,
      inapp_enabled: boolToNumber(formValue.inAppEnable),
      inapp_message_content: formValue.inAppMessageContent,
      inapp_message_title: formValue.inAppMessageTitle,
      sms_content: formValue.smsContent,
      sms_enabled: boolToNumber(formValue.smsEnable),
    })
      .pipe(
        finalize(() => {
          this.isSubmitting = false;
        }),
      )
      .subscribe(() => {
        this.message.success(this.transloco.translate('update_success'));
        this.router.navigate(['/schedule/reminder']);
      }, () => {
        this.message.error(this.transloco.translate('error.save_failed'));
      });
  }

}
