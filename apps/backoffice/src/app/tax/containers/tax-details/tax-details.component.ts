import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TaxService } from '@bo/core/services/data/tax.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { finalize } from 'rxjs/operators';

interface TaxItem {
  variant_id: string;
  product_id: string;
  name: string;
  code: string;
  quantity: number;
  slDangDatNcc?: number;
  slDaDat?: number;
  tonKhoToiThieu?: number;
  duyTriTon?: number;
  lotDate?: string;
}

interface TaxResponse {
  error: number;
  msg: string;
  data: {
    taxs?: {
      id: string;
      name: string;
      code: string;
      is_active: boolean;
      is_default: boolean;
      location: string | null;
      priority: number;
      products: TaxItem[];
    };
    Tax?: {
      id: string;
      name: string;
      code: string;
      is_active: boolean;
      is_default: boolean;
      location: string | null;
      priority: number;
      products: TaxItem[];
    };
  };
}

@Component({
  selector: 'be-tax-details',
  templateUrl: './tax-details.component.html',
  styleUrls: ['./tax-details.component.scss'],
})
export class TaxDetailComponent implements OnInit {
  isLoading = false;
  taxItems: TaxItem[] = [];
  taxId: string | null = null;
  taxName: string | null = null;

  constructor(
    private taxService: TaxService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.taxId = this.route.snapshot.paramMap.get('id');
    console.log('Tax ID from route:', this.taxId);
    if (this.taxId) {
      this.loadTaxItems();
    } else {
      this.message.error(this.transloco.translate('errors.invalid_tax_id'));
      this.router.navigateByUrl('/ax');
    }
  }

  loadTaxItems(): void {
    this.isLoading = true;
    this.taxService.getTax(this.taxId!)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe(
        (res: any) => {
          const response = res as TaxResponse;
          console.log('API Response:', response);
          if (response.error === 0 && response.data && response.data.taxs) {
            this.taxName = response.data.taxs.name;
            this.taxItems = response.data.taxs.products.map(item => ({
              variant_id: item.variant_id,
              product_id: item.product_id,
              name: item.name,
              code: item.code,
              quantity: item.quantity,
              slDangDatNcc: 0,
              slDaDat: 0,
              tonKhoToiThieu: 0,
              duyTriTon: 0,
              lotDate: '-',
            }));
            console.log('Mapped taxItems:', this.taxItems);
          } else {
            this.message.error(this.transloco.translate('errors.fetch_failed'));
          }
        },
        (err) => {
          console.error('API Error:', err);
          this.message.error(this.transloco.translate('errors.fetch_failed'));
        }
      );
  }
}