import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { UserService } from '@bo/core/services/data/user.service';
import { HeaderService } from '@bo/core/services/header.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { UploadFile, UploadFilter } from 'ng-zorro-antd/upload';
import { Observable, Observer } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-user-profile',
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.scss'],
})
export class UserProfileComponent implements OnInit, OnDestroy {
  constructor(
    private msg: NzMessageService,
    private userService: UserService,
    private fb: FormBuilder,
    private header: HeaderService,
  ) { }
  rfUserProfile: FormGroup;
  switchValue = false;
  showDefaultAvatar = false;
  loading = false;
  defaultAvatar = '/assets/img/portrait_placeholder.png';
  userLogin = {
    address_line2: '',
    city: '',
    display_name: '',
    email: '',
    first_name: '',
    home_phone: '',
    id: '',
    last_name: '',
    mid_name: '',
    mobile_phone: '',
    photo_url: '',
    pin_required: '',
    pos_pin: '',
    postcode: '',
    state: '',
    street_address: '',
    suburb: '',
    work_phone: '',
  };

  filters: UploadFilter[] = [
    {
      name: 'type',
      fn: (fileList: UploadFile[]) => {
        const filterFiles = fileList.filter(w => ['image/png'].indexOf(w.type));
        if (filterFiles.length !== fileList.length) {
          this.msg.error(`Only PNG file are accepted`);
          return filterFiles;
        }

        return fileList;
      },
    },
    {
      name: 'async',
      fn: (fileList: UploadFile[]) => {
        return new Observable((observer: Observer<UploadFile[]>) => {
          // doing
          observer.next(fileList);
          observer.complete();
        });
      },
    },
  ];

  fileList = [];

  ngOnInit() {
    this.header.title = 'user_profile_page_title';
    this.createFormControl();
    this.getCurrentUserProfile();
  }
  ngOnDestroy() {
    this.header.title = '';
  }
  onSubmit() {
    this.loading = true;
    this.userService.updateUserProfile(this.rfUserProfile.value)
      .pipe(
        finalize(() => this.loading = false)
      ).subscribe(value  => {
        console.log(value);
      });
  }
  getCurrentUserProfile() {
    this.loading = true;
    this.userService
      .getUserprofile()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe(data => {
        const userData = {
          address_line2: data.address_line2,
          city: data.city,
          display_name: data.display_name,
          email: data.email,
          first_name: data.first_name,
          home_phone: data.home_phone,
          id: data.id,
          last_name: data.last_name,
          mid_name: data.mid_name,
          mobile_phone: data.mobile_phone,
          photo_url: data.photo_url,
          pin_required: data.pin_required,
          pos_pin: data.pos_pin,
          postcode: data.postcode,
          state: data.state,
          street_address: data.street_address,
          suburb: data.suburb,
          work_phone: data.work_phone,
        };
        this.rfUserProfile.patchValue(userData);
        this.userLogin = userData;
        this.loading = false;
        this.checkAvatar(data.photo_url);
      });
  }

  checkAvatar(url: string) {
    if (url == null || url == '' || url == undefined) {
      console.log('Avatar null');
      this.showDefaultAvatar = true;
    }
  }
  resetForm() {
    this.rfUserProfile.reset({
      address_line2: this.userLogin.address_line2,
      city: this.userLogin.city,
      display_name: this.userLogin.display_name,
      email: this.userLogin.email,
      first_name: this.userLogin.first_name,
      home_phone: this.userLogin.home_phone,
      id: this.userLogin.id,
      last_name: this.userLogin.last_name,
      mid_name: this.userLogin.mid_name,
      mobile_phone: this.userLogin.mobile_phone,
      photo_url: this.userLogin.photo_url,
      pin_required: this.userLogin.pin_required,
      pos_pin: this.userLogin.pos_pin,
      postcode: this.userLogin.postcode,
      state: this.userLogin.state,
      street_address: this.userLogin.street_address,
      suburb: this.userLogin.suburb,
      work_phone: this.userLogin.work_phone,
    });
  }
  createFormControl() {
    this.rfUserProfile = this.fb.group({
      address_line2: '',
      city: '',
      display_name: '',
      email: '',
      first_name: '',
      home_phone: '',
      id: '',
      last_name: '',
      mid_name: '',
      mobile_phone: '',
      photo_url: '',
      pin_required: '',
      pos_pin: '',
      postcode: '',
      state: '',
      street_address: '',
      suburb: '',
      work_phone: '',
    });
  }
  handleChange(info: any): void {
    const fileList = info.fileList;
    // 2. read from response and show file link
    if (info.file.response) {
      info.file.url = info.file.response.url;
    }
    // 3. filter successfully uploaded files according to response from server
    this.fileList = fileList.filter((item: any) => {
      if (item.response) {
        return item.response.status === 'success';
      }
      return true;
    });
  }
}
