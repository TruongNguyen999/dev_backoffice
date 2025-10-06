import { Component, OnInit } from '@angular/core';

interface PromotionScheme {
  code: string;
  name: string;
  type: string;
  startDate: string;
  endDate: string;
  status: string;
}

@Component({
  selector: 'app-promotion-schemes-list',
  templateUrl: './promotion-schemes-list.component.html',
  styleUrls: ['./promotion-schemes-list.component.scss'],
})
export class PromotionSchemesListComponent implements OnInit {
  promotionSchemes: PromotionScheme[] = [];
  filteredSchemes: PromotionScheme[] = [];
  selectedStatus: string = 'Đang Hiệu Lực';

  ngOnInit(): void {
    this.promotionSchemes = [
      {
        code: 'KM001',
        name: 'Khuyến mãi Tết',
        type: 'Giảm giá',
        startDate: '01/01/2025 08:00',
        endDate: '10/01/2025 23:59',
        status: 'Đang Hiệu Lực',
      },
      {
        code: 'KM002',
        name: 'Xuân yêu thương',
        type: 'Tặng quà',
        startDate: '05/01/2025 10:30',
        endDate: '15/01/2025 20:00',
        status: 'Đang Hiệu Lực',
      },
      {
        code: 'KM003',
        name: 'Giảm giá sốc',
        type: 'Giảm giá',
        startDate: '10/05/2025 10:00',
        endDate: '15/05/2025 22:00',
        status: 'Đang Hiệu Lực',
      },
      {
        code: 'KM004',
        name: 'Mua 1 tặng 1',
        type: 'Tặng quà',
        startDate: '15/06/2025 14:30',
        endDate: '30/06/2025 21:00',
        status: 'Đang Hiệu Lực',
      },
      {
        code: 'KM005',
        name: 'Black Friday',
        type: 'Giảm giá',
        startDate: '29/11/2025 10:00',
        endDate: '29/11/2025 23:59',
        status: 'Đang Hiệu Lực',
      },
      {
        code: 'KM006',
        name: 'Khuyến mãi Noel',
        type: 'Tặng quà',
        startDate: '24/12/2025 10:00',
        endDate: '25/12/2025 23:00',
        status: 'Đang Hiệu Lực',
      },
      {
        code: 'KM007',
        name: 'Ngày Nhà giáo',
        type: 'Tặng quà',
        startDate: '20/11/2025 08:00',
        endDate: '20/11/2025 20:00',
        status: 'Đang Hiệu Lực',
      },
      {
        code: 'KM008',
        name: 'Valentine ngọt ngào',
        type: 'Giảm giá',
        startDate: '14/02/2025 08:00',
        endDate: '14/02/2025 22:00',
        status: 'Đang Hiệu Lực',
      },
      {
        code: 'KM009',
        name: 'Lễ 30/4',
        type: 'Giảm giá',
        startDate: '28/04/2025 09:00',
        endDate: '30/04/2025 23:59',
        status: 'Đang Hiệu Lực',
      },
      {
        code: 'KM010',
        name: 'Lễ Quốc khánh',
        type: 'Tặng quà',
        startDate: '02/09/2025 10:00',
        endDate: '02/09/2025 23:00',
        status: 'Đang Hiệu Lực',
      },
    ];
    this.applyFilter();
  }

  applyFilter(): void {
    this.filteredSchemes = this.promotionSchemes.filter(
      scheme => scheme.status === this.selectedStatus,
    );
  }

  onStatusChange(): void {
    this.applyFilter();
  }

  onAddNew(): void {
    // Điều hướng sang màn hình tạo mới (tuỳ router)
    console.log('Thêm mới khuyến mãi');
  }

  onEdit(scheme: PromotionScheme): void {
    console.log('Edit:', scheme.code);
  }

  onDelete(scheme: PromotionScheme): void {
    console.log('Delete:', scheme.code);
  }
}
