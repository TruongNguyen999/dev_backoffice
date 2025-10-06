import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { RouterModule } from '@angular/router';
import { GroupMemberListComponent } from './containers/group-memeber-list/group-member-list.component';
import { MemberListComponent } from './containers/member-list/member-list.component';
import { MEMBER_ROUTES } from './constants/member.router';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';

@NgModule({
  declarations: [GroupMemberListComponent, MemberListComponent],
  imports: [
    CommonModule,
    FormsModule,
    NzTableModule,
    NzButtonModule,
    NzInputModule,
    RouterModule.forChild(MEMBER_ROUTES),
    NzSelectModule,
    NzTagModule,
    NzIconModule,
    NzPaginationModule,
  ],
  exports: [GroupMemberListComponent, MemberListComponent],
})
export class MemberModule {}
