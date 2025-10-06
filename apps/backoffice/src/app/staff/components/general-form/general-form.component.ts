import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ImageService } from '@bo/core/services/image.service';
import { UploadFile } from 'ng-zorro-antd';

@Component({
  selector: 'be-general-form',
  templateUrl: './general-form.component.html',
  styleUrls: ['./general-form.component.scss'],
})
export class GeneralFormComponent implements OnInit {
  @Input() createStaffForm: FormGroup;


  get avatarUrl(): FormControl {
    return this.createStaffForm.get('avatarUrl') as FormControl;
  }

  get isUploadingImage() {
    return this.imageService.isUploading;
  }

  constructor(
    private imageService: ImageService,
  ) {
  }

  ngOnInit() {
  }


  beforeUploadAvatar = (file: UploadFile) => {
    this.onChangeAvatar(file);
    return false;
  };

  onChangeAvatar = async (file) => {
    const { url } = await this.imageService.uploadImage(file);
    this.avatarUrl.patchValue(url);
  };
}
