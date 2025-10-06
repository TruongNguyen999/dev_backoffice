import { Component, forwardRef, OnInit, Optional } from '@angular/core';
import { AngularFireStorage } from '@angular/fire/storage';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { AppContext } from '@bo/core/services/app-context.service';
import { generatePushId } from '@bo/core/utils';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { BaseControlValueAccessor } from '../base-control-value-accessor';

const placeholder = '/assets/img/portrait_placeholder.png';

@Component({
  selector: 'be-photo',
  templateUrl: './photo.component.html',
  styleUrls: ['./photo.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PhotoComponent),
      multi: true
    }
  ]
})
export class PhotoComponent extends BaseControlValueAccessor implements OnInit {

  placeholder = placeholder;

  isLoading = false;

  constructor(
    @Optional() controlContainer: ControlContainer,
    private appContext: AppContext,
    private transloco: TranslocoService,
    private msg: NzMessageService,
    private storage: AngularFireStorage
  ) {
    super(controlContainer);
  }

  ngOnInit() {
  }

  async onChange($event: Event) {
    this.isLoading = true;

    const element = $event.target as HTMLInputElement;
    const file: File = element.files[0];

    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      this.msg.error(this.transloco.translate('image.error.lessThan2M'));
      this.isLoading = false;
      return;
    }

    const id = generatePushId();
    const ref = this.storage.ref(`companies/${this.appContext.user.company_id}/images/${id}`);

    const snapshot = await ref.put(file);
    const url = await snapshot.ref.getDownloadURL();

    this.control.setValue(url);
    this.isLoading = false;
  }

  onUploadImageClick(inputEl: HTMLInputElement) {
    inputEl.click();
  }
}
