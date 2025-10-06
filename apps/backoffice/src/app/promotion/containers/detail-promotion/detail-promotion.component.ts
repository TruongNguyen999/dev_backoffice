import { Component, Input, OnInit } from '@angular/core';
import { NzModalRef } from 'ng-zorro-antd/modal';
import { PromotionService } from '@bo/core/services/data';

@Component({
  selector: 'app-detail-promotion',
  templateUrl: './detail-promotion.component.html',
  styleUrls: ['./detail-promotion.component.scss'],
})
export class DetailPromotionComponent implements OnInit {
  @Input() promotionId!: string;
  data: any;

  constructor(
    private modalRef: NzModalRef,
    private promotionService: PromotionService,
  ) {}

  ngOnInit(): void {
    console.log('🟡 [DetailComponent] promotionId nhận vào:', this.promotionId);

    if (this.promotionId) {
      this.promotionService.findOne(this.promotionId).subscribe({
        next: res => {
          console.log('✅ Dữ liệu chi tiết:', res);
          this.data = {
            name: res.name,
            code: res.code,
            description: res.description,
            channels: res.channels || [],
            dateRange: [
              res.limit_from_date ? res.limit_from_date.substring(0, 10) : '',
              res.limit_to_date ? res.limit_to_date.substring(0, 10) : '',
            ],
            timeRange: res.timeRange || '00:00 - 23:59',
            allowMultiple: res.allowMultiple || false,
            tags: res.tags || [],
            warnBeforeEnd: res.warnBeforeEnd || false,
          };
        },
        error: err => {
          console.error('❌ Lỗi khi gọi findOne:', err);
        },
      });
    } else {
      console.warn('⚠️ Không nhận được promotionId!');
    }
  }

  onClose(): void {
    this.modalRef.close();
  }
}
