import { Injectable } from '@angular/core';
import { AngularFireStorage } from '@angular/fire/storage';
import { generatePushId } from '@bo/core/utils';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService, UploadFile } from 'ng-zorro-antd';
import { AppContext } from './app-context.service';

@Injectable({
  providedIn: 'root'
})
export class ImageService {

  isUploading = false;

  constructor(
    private message: NzMessageService,
    private transloco: TranslocoService,
    private storage: AngularFireStorage,
    private appContext: AppContext,
  ) { }

  uploadImage = async (file: UploadFile | File) => {
    this.isUploading = true;
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      this.message.error(this.transloco.translate('image.error.lessThan2M'));
      this.isUploading = false;
      return {
        err: this.transloco.translate('image.error.lessThan2M')
      };
    }

    const id = generatePushId();
    const ref = this.storage.ref(`companies/${this.appContext.user.company_id}/images/${id}`);

    const snapshot = await ref.put(file);
    const url = await snapshot.ref.getDownloadURL();

    this.isUploading = false;

    return {
      url, id,
    };
  };
}
