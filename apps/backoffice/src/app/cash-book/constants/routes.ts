import { Routes } from '@angular/router';
import { EditCashbookFormComponent } from '@bo/cash-book/containers/edit-cashbook-form/edit-cashbook-form.component';
import { CashBookComponent } from '../cash-book.component';
import { CashBookHistoryComponent } from '../containers/cash-book-history/cash-book-history.component';
import { CreateCashbookFormComponent } from '../containers/create-cashbook-form/create-cashbook-form.component';
import { TakingDetailComponent } from '../containers/taking-detail/taking-detail.component';

export const routes: Routes = [
  {
    path: '',
    component: CashBookComponent,
    children: [
      {
        path: '',
        component: CashBookHistoryComponent,
      },
      {
        path: 'cashbook',
        children: [
          {
            path: 'create/:type',
            component: CreateCashbookFormComponent,
          },
          {
            path: 'edit/:id',
            component: EditCashbookFormComponent,
          },
        ],
      },
      {
        path: 'takings/:id',
        component: TakingDetailComponent,
      },
    ],
  },
];
