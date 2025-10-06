import { Routes } from '@angular/router';
import { GroupMemberListComponent } from '../containers/group-memeber-list/group-member-list.component';
import { MemberListComponent } from '../containers/member-list/member-list.component';
export const MEMBER_ROUTES: Routes = [
  {
    path: 'group',
    component: GroupMemberListComponent,
  },
  {
    path: 'list',
    component: MemberListComponent,
  },
];
