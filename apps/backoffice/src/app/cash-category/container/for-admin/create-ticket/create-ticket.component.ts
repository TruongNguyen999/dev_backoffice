import { Component, Input, OnInit } from '@angular/core';
import { CashMovementListService } from '@bo/core/services/data/cash-movement.service';
import { Site } from '@bepos/models-v1';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import { NzMessageService, NzModalRef } from 'ng-zorro-antd';

@Component({
  selector: 'app-create-ticket',
  templateUrl: './create-ticket.component.html',
  styleUrls: ['./create-ticket.component.scss'],
})
export class CreateTicketComponent implements OnInit {
  // Chi nhánh
  siteList: Site[] = [];
  @Input() selectedSiteId: string;
  ticketType: 'thu' | 'chi' = 'thu';

  ticket = {
    category: '',
    transactionDate: new Date().toISOString().substring(0, 10),
    branch: '',
    amount: 0,
    notes: '', // Thay description bằng notes để phù hợp JSON
    account: '',
    // Thêm các trường từ JSON API
    direction: 'in',
    status: 'pending', // Mặc định là 'pending', có thể thay đổi dựa trên quyền
    type: '', // Sẽ ánh xạ từ category
    reference_id: '', // Cần lấy từ hệ thống hoặc người dùng
    reference_type: '', // Cần lấy từ hệ thống hoặc người dùng
    created_at_site_id: '', // Giả lập, cần từ auth
    created_by_employee_id: '17cb639e-a6f1-449c-916a-042568bb2add', // Giả lập, cần từ auth
    created_app_name: 'portal', // Mặc định là 'portal'
    ticketCode: '', // Mã phiếu auto-gen
  };

  constructor(
    private cashMovementService: CashMovementListService,
    private siteService: SiteService,
    private message: NzMessageService,
    private modalRef: NzModalRef,
  ) { }

  ngOnInit(): void {
    const modalData = (window as any).nzModalData;
    this.loadSites();
    if (this.selectedSiteId) {
      this.ticket.created_at_site_id = this.selectedSiteId;
    }
    if (modalData && modalData.ticketType) {
      this.ticketType = modalData.ticketType;
      this.mapTypeToDirection();
    }
  }
  loadSites() {
    const body = {
      limit: 50000, // hoặc tuỳ theo nhu cầu
      page: 1,
      search: '',
    };
    this.siteService.getAllSite(body).subscribe(res => {
      this.siteList = res.data.Sites || [];
    });
  }

  mapTypeToDirection(): void {
    this.ticket.direction = this.ticketType === 'thu' ? 'in' : 'out';
    this.ticket.type = this.ticket.category.toLowerCase().replace(/ /g, '_');
  }

  onSubmit(): void {
    const body = {
      amount: this.ticket.amount * (this.ticketType === 'chi' ? -1 : 1),
      direction: this.ticketType === 'chi' ? 'out' : 'in',
      notes: this.ticket.notes,
      status: this.ticket.status,
      type: this.ticket.type,
      created_at_site_id: this.ticket.created_at_site_id,
      created_by_employee_id: this.ticket.created_by_employee_id,
      created_app_name: this.ticket.created_app_name,
    };
    this.cashMovementService
      .create(body, this.ticket.created_at_site_id)
      .subscribe({
        next: (res) => {
          if (res.error != 0) {
            this.message.error(res.msg || 'Thêm mới phiếu thu chi thất bại');
            return;
          }
          this.message.success(res.msg || 'Thêm mới phiếu thu chi thành công');
          this.modalRef.close('success');
        },
      });
  }

  onAmountInput(event: any) {
    const value = Number(Math.abs(event.target.value));
    this.ticket.amount = value;
  }
}
