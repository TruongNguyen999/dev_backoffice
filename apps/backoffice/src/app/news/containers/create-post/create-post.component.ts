import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NewsService } from '@bo/core/services/data/news.service';
import { HeaderService } from '@bo/core/services/header.service';
import { ImageService } from '@bo/core/services/image.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService, UploadFile } from 'ng-zorro-antd';
import { ICreateAndClearValidator, POST_TYPE } from 'libs/models-v1/src/lib/news';
import { finalize, startWith, tap } from 'rxjs/operators';

@Component({
  selector: 'be-create-post',
  templateUrl: './create-post.component.html',
  styleUrls: ['./create-post.component.scss'],
})
export class CreatePostComponent implements OnInit, OnDestroy {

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
  POST_TYPE = POST_TYPE;
  createCateForm: FormGroup;
  isSubmitting = false;

  get enName(): FormControl {
    return this.createCateForm.get('enName') as FormControl;
  }

  get enLink(): FormControl {
    return this.createCateForm.get('enLink') as FormControl;
  }

  get viLink(): FormControl {
    return this.createCateForm.get('viLink') as FormControl;
  }

  get enContent(): FormControl {
    return this.createCateForm.get('enContent') as FormControl;
  }

  get viContent(): FormControl {
    return this.createCateForm.get('viContent') as FormControl;
  }

  get viName(): FormControl {
    return this.createCateForm.get('viName') as FormControl;
  }

  get banner(): FormControl {
    return this.createCateForm.get('banner') as FormControl;
  }

  get contentType(): FormControl {
    return this.createCateForm.get('contentType') as FormControl;
  }

  get category(): FormControl {
    return this.createCateForm.get('category') as FormControl;
  }

  get id(): string {
    return this.activatedRoute.snapshot.paramMap.get('id');
  }


  constructor(
    private fb: FormBuilder,
    private header: HeaderService,
    public imageService: ImageService,
    private newsService: NewsService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
  ) {
  }

  ngOnInit() {
    this.header.title = this.id ? 'news.edit_post' : 'news.create_post';
    this.createCateForm = this.fb.group({
      enName: [null, Validators.required],
      viName: [null, Validators.required],
      displayOrder: [1, Validators.required],
      category: [null, Validators.required],
      banner: [null, Validators.required],
      enLink: null,
      viLink: null,
      enContent: null,
      viContent: null,
      contentType: POST_TYPE.URL,
    });

    this.watchContentTypeChange();

    if (this.id) {
      this.getPostDetail();
    }
  }

  getPostDetail() {
    this.newsService.getPostDetail({ id: this.id }).subscribe((post) => {
      this.createCateForm.patchValue({
        enName: post.description.en,
        viName: post.description.vi,
        category: post.category_id,
        banner: post.image,
        enLink: post.url.en,
        viLink: post.url.vi,
        enContent: post.content.en,
        viContent: post.content.vi,
        contentType: post.type,
      });
    });
  }

  updateValidators(params: ICreateAndClearValidator[]) {
    params.forEach((p) => {
      const control = this.createCateForm.get(p.name);
      if (p.type === 'add') {
        control.setValidators(p.validator);
      }
      if (p.type === 'clear') {
        control.clearValidators();
      }
      control.updateValueAndValidity();
    });
  }

  watchContentTypeChange() {
    this.contentType.valueChanges.pipe(
      startWith(POST_TYPE.URL),
      tap((type) => {
        if (type === POST_TYPE.URL) {
          const params: ICreateAndClearValidator[] = [
            {
              name: 'enLink',
              type: 'add',
              validator: Validators.required,
            },
            {
              name: 'viLink',
              type: 'add',
              validator: Validators.required,
            },
            {
              name: 'viContent',
              type: 'clear',
            },
            {
              name: 'enContent',
              type: 'clear',
            }];
          this.updateValidators(params);
        }

        if (type === POST_TYPE.HTML) {
          const params: ICreateAndClearValidator[] = [
            {
              name: 'enContent',
              type: 'add',
              validator: Validators.required,
            },
            {
              name: 'viContent',
              type: 'add',
              validator: Validators.required,
            },
            {
              name: 'enLink',
              type: 'clear',
            },
            {
              name: 'viLink',
              type: 'clear',
            }];
          this.updateValidators(params);
        }

        this.createCateForm.updateValueAndValidity({ onlySelf: true });
      }),
    ).subscribe();
  }

  ngOnDestroy() {
    this.header.title = '';
  }

  onBackToList() {
    this.router.navigate(['marketing', 'news', 'posts']);
  }

  onSubmit = (status) => () => {
    this.createCateForm.markAllAsTouched();
    const isValid = this.createCateForm.valid;
    const value = this.createCateForm.value;
    if (isValid) {
      this.isSubmitting = true;
      this.newsService.saveNews({
        category_id: value.category,
        description: {
          en: value.enName,
          vi: value.viName,
        },
        image: value.banner,
        url: {
          en: value.enLink,
          vi: value.viLink,
        },
        content: {
          en: value.enContent,
          vi: value.viContent,
        },
        type: value.contentType,
        status,
        ...this.id && { id: this.id },
      }).pipe(
        finalize(
          () => this.isSubmitting = false,
        ),
      ).subscribe(({ id }: any) => {
        this.message.success(this.transloco.translate('update_success'));
        if (id) {
          this.router.navigate(['marketing', 'news', 'posts', 'create', `${id}`]);
        }
      }, () => {
        this.message.error(this.transloco.translate('error.save_failed'));
      });
    }
  };

  onSaveAsDraft = this.onSubmit('draft');
  onPost = this.onSubmit('posted');


  beforeUploadBanner = (file: UploadFile) => {
    this.onChangeBanner(file);
    return false;
  };

  onChangeBanner = async (file) => {
    const { url } = await this.imageService.uploadImage(file);
    this.banner.patchValue(url);
  };

  onDeleteBanner() {
    this.banner.patchValue('');
  }
}
