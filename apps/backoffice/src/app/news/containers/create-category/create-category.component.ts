import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NewsService } from '@bo/core/services/data/news.service';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { debounce, debounceTime, finalize } from 'rxjs/operators';

@Component({
  selector: 'be-create-category',
  templateUrl: './create-category.component.html',
  styleUrls: ['./create-category.component.scss'],
})
export class CreateCategoryComponent implements OnInit, OnDestroy {

  createCateForm: FormGroup;
  isSubmitting = false;

  get enName(): FormControl {
    return this.createCateForm.get('enName') as FormControl;
  }

  get viName(): FormControl {
    return this.createCateForm.get('viName') as FormControl;
  }

  get id(): string {
    return this.activatedRoute.snapshot.paramMap.get('id');
  }


  constructor(
    private fb: FormBuilder,
    private header: HeaderService,
    private newsService: NewsService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
  ) {
  }

  ngOnInit() {
    this.header.title = this.id ? 'news.edit_category' :'news.create_category';
    this.createCateForm = this.fb.group({
      enName: [null, [Validators.required, Validators.min(3)]],
      viName: [null, Validators.required],
      displayOrder: [1, Validators.required],
      template: 'horizontal_list_small',
    });

    if (this.id) {
      this.getCategoryDetail();
    }
  }

  getCategoryDetail() {
    this.newsService.getCategoryDetail({ id: this.id }).subscribe((category) => {
      this.createCateForm.patchValue({
        enName: category.title.en,
        viName: category.title.vi,
        displayOrder: category.display_order,
        template: category.template,
      });
    });
  }

  ngOnDestroy() {
    this.header.title = '';
  }

  onBackToList() {
    this.router.navigate(['marketing', 'news', 'categories']);
  }

  onSubmit() {
    this.createCateForm.markAllAsTouched();
    const isValid = this.createCateForm.valid;
    const value = this.createCateForm.value;
    if (isValid) {
      this.isSubmitting = true;
      this.newsService.saveNewsCategory({
        title: {
          en: value.enName,
          vi: value.viName,
        },
        display_order: value.displayOrder,
        template: value.template,
        ...this.id && { id: this.id },
      }).pipe(
        debounceTime(500),
        finalize(
          () => this.isSubmitting = false,
        ),
      ).subscribe(({ id }: any) => {
        this.message.success(this.transloco.translate('update_success'));
        if (id) {
          this.router.navigate(['marketing', 'news', 'categories', 'create', `${id}`]);
        }
      }, () => {
        this.message.error(this.transloco.translate('error.save_failed'));
      });
    }
  }

}
