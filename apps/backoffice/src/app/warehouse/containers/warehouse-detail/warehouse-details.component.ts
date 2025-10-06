import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { WarehouseService } from '@bo/core/services/data/warehouse.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-warehouse-details',
  templateUrl: './warehouse-details.component.html',
  styleUrls: ['./warehouse-details.component.scss'],
})
export class WarehouseDetailsComponent implements OnInit {
  isLoading = false;
  isClone = false;
  pendingValue: any;

  get id() {
    return this.activatedRoute.snapshot.paramMap.get('id');
  }

  constructor(
    private siteService: WarehouseService,
    private activatedRoute: ActivatedRoute,
  ) {}

  ngOnInit() {
    this.getCampaignDetails();
  }

  getCampaignDetails() {
    console.log('Fetching details for id:', this.id);
    this.isLoading = true;
    this.siteService.getWarehouseDetail(this.id)
      .pipe(
        finalize(() => this.isLoading = false),
      )
      .subscribe({
        next: (data) => {
          console.log('API Response:', data);
          // Flatten the structure: extract the Site object and merge with id
          this.pendingValue = { ...data, id: this.id };
          console.log('Updated pendingValue:', this.pendingValue);
        },
        error: (err) => console.error('Error fetching details:', err),
      });

    this.activatedRoute.data.subscribe(data => {
      this.isClone = !!data.isClone;
    });
  }

  updatePendingValue(newValue: any) {
    this.pendingValue = { ...this.pendingValue, ...newValue };
  }
}