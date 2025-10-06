import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';
import {
  NzButtonModule,
  NzCardModule,
  NzIconModule,
  NzInputModule,
  NzInputNumberModule,
  NzRadioModule,
  NzSpinModule,
  NzUploadModule,
} from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { CreateCategoryComponent } from './containers/create-category/create-category.component';
import { CreatePostComponent } from './containers/create-post/create-post.component';
import { NewsCategoriesComponent } from './containers/news-categories/news-categories.component';
import { NewsPostsComponent } from './containers/news-posts/news-posts.component';
import { NewsComponent } from './news.component';


@NgModule({
  declarations: [NewsComponent, NewsPostsComponent, NewsCategoriesComponent, CreateCategoryComponent, CreatePostComponent],
  imports: [
    CommonModule,
    RouterModule,
    RouterModule.forChild(routes),
    NzCardModule,
    TranslocoModule,
    SharedModule,
    NzButtonModule,
    NzIconModule,
    NzInputModule,
    ReactiveFormsModule,
    NzInputNumberModule,
    NzSpinModule,
    NzUploadModule,
    NzRadioModule,
    EditorModule,
  ],
  providers: [
    { provide: TINYMCE_SCRIPT_SRC, useValue: 'tinymce/tinymce.min.js' }
  ]
})
export class NewsModule {
}
