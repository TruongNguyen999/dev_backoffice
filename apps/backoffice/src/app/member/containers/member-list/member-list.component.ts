import { Component, OnInit } from '@angular/core';
import { CustomerService } from '@bo/core/services/customer.service';

@Component({
  selector: 'app-member-list',
  templateUrl: './member-list.component.html',
  styleUrls: ['./member-list.component.scss'],
})
export class MemberListComponent implements OnInit {
  pageIndex = 1;
  members: any[] = [];

  constructor(private customerService: CustomerService) {}

  ngOnInit(): void {
    this.loadMembers();
  }

  loadMembers(): void {
    const requestBody = {
      page: 1,
      limit: 100,
      keyword: '',
      filters: [],
      sort: [],
    };

    this.customerService.getAllCustomer(requestBody).subscribe(res => {
      const rows = res || [];

      this.members = rows.map((item, index) => {
        const fullName = `${item.first_name || ''} ${item.mid_name ||
          ''} ${item.last_name || ''}`.trim();

        return {
          avatar:
            item.photo_url ||
            `https://i.pravatar.cc/150?img=${(index % 70) + 1}`,
          code:
            item.customer_code ||
            `MBR${(index + 1).toString().padStart(3, '0')}`,
          name: fullName || 'Không rõ',
          type: item.membership_rank || 'Thường',
          startDate: item.created_at
            ? new Date(item.created_at).toLocaleDateString('vi-VN')
            : 'N/A',
          endDate: '25/05/2026',
          status: item.active ? 'Đang Hiệu Lực' : 'Đã Hết Hạn',
        };
      });
    });
  }

  getTypeClass(type: string): string {
    switch (type) {
      case 'VIP':
        return 'vip-tag';
      case 'Vàng':
        return 'gold-tag';
      case 'Thường':
        return 'default-tag';
      default:
        return '';
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'Đang Hiệu Lực':
        return 'green';
      case 'Đã Hết Hạn':
        return 'red';
      case 'Sắp Hết Hạn':
        return 'orange';
      default:
        return 'default';
    }
  }
}
