import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-group-member-list',
  templateUrl: './group-member-list.component.html',
  styleUrls: ['./group-member-list.component.scss'],
})
export class GroupMemberListComponent implements OnInit {
  searchText = '';
  selectedStatus = '';
  memberList = [
    {
      code: 'BRONZE',
      name: 'Bronze Member',
      discount: '5%',
      birthdayDiscount: '0%',
      note: 'Initial tier for new members.',
      status: 'Active',
    },
    {
      code: 'SILVER',
      name: 'Silver Tier',
      discount: '10%',
      birthdayDiscount: '5%',
      note: 'Achieved after 1 year or X points.',
      status: 'Active',
    },
    {
      code: 'GOLD',
      name: 'Gold VIP',
      discount: '15%',
      birthdayDiscount: '10%',
      note: 'Requires significant spending or activity.',
      status: 'Active',
    },
    {
      code: 'PLATINUM',
      name: 'Platinum Elite',
      discount: '20%',
      birthdayDiscount: '15%',
      note: 'Top tier, exclusive benefits.',
      status: 'Active',
    },
    {
      code: 'DEACTIVATED',
      name: 'Deactivated Tier',
      discount: '0%',
      birthdayDiscount: '0%',
      note: 'Reserved for inactive accounts.',
      status: 'Inactive',
    },
    {
      code: 'BRONZE-ARCHIVED',
      name: 'Bronze Member (Archived)',
      discount: '5%',
      birthdayDiscount: '0%',
      note: 'Legacy tier, no new members.',
      status: 'Inactive',
    },
    {
      code: 'GOLD-PREMIER',
      name: 'Gold Premier',
      discount: '18%',
      birthdayDiscount: '12%',
      note: 'Mid-level Gold tier.',
      status: 'Active',
    },
    {
      code: 'FOUNDER',
      name: 'Founder Member',
      discount: '25%',
      birthdayDiscount: '20%',
      note: 'Special tier for early adopters.',
      status: 'Active',
    },
    {
      code: 'TRIAL',
      name: 'Trial User',
      discount: '0%',
      birthdayDiscount: '0%',
      note: 'Temporary status for new sign-ups.',
      status: 'Inactive',
    },
    {
      code: 'VIP-PLUS',
      name: 'VIP Plus',
      discount: '22%',
      birthdayDiscount: '18%',
      note: 'Enhanced VIP benefits.',
      status: 'Active',
    },
  ];
  filteredList = [...this.memberList];

  ngOnInit(): void {
    this.filterStatus();
  }

  filterStatus(): void {
    this.filteredList = this.memberList.filter(
      item =>
        (!this.selectedStatus ||
          item.status.toLowerCase() === this.selectedStatus.toLowerCase()) &&
        (!this.searchText ||
          item.code.toLowerCase().includes(this.searchText.toLowerCase()) ||
          item.name.toLowerCase().includes(this.searchText.toLowerCase())),
    );
  }

  addNew() {
    console.log('Add new member group');
  }

  editItem(item: any) {
    console.log('Edit:', item);
  }

  deleteItem(item: any) {
    console.log('Delete:', item);
  }
}
