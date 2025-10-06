import { Routes } from '@angular/router';
import { PERMISSION } from '@bo/core/constants/permissions';
import { PermissionGuard } from '@bo/core/guards/permission.guard';
import { CreateCategoryComponent } from '@bo/news/containers/create-category/create-category.component';
import { CreatePostComponent } from '@bo/news/containers/create-post/create-post.component';
import { NewsCategoriesComponent } from '@bo/news/containers/news-categories/news-categories.component';
import { NewsPostsComponent } from '@bo/news/containers/news-posts/news-posts.component';
import { NewsComponent } from '@bo/news/news.component';

export const routes: Routes = [
  {
    path: '',
    component: NewsComponent,
    data: { permissions: [PERMISSION.CAN_MANAGE_POST] },
    canActivate: [PermissionGuard],
    children: [
      {
        path: 'categories',
        data: { permissions: [PERMISSION.CAN_MANAGE_POST] },
        canActivateChild: [PermissionGuard],
        children: [
          {
            path: '',
            component: NewsCategoriesComponent,
          },
          {
            path: 'create/:id',
            component: CreateCategoryComponent,
          },
          {
            path: 'create',
            component: CreateCategoryComponent,
          },
        ],
      },
      {
        path: 'posts',
        data: { permissions: [PERMISSION.CAN_MANAGE_POST] },
        canActivateChild: [PermissionGuard],
        children: [
          {
            path: '',
            component: NewsPostsComponent,
          },
          {
            path: 'create/:id',
            component: CreatePostComponent,
          },
          {
            path: 'create',
            component: CreatePostComponent,
          },
        ],
      },
    ],
  },
];
