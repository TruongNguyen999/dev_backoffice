import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BrandService } from '@bo/core/services/data';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-brand-details',
  templateUrl: './brand-details.component.html',
  styleUrls: ['./brand-details.component.scss'],
})
export class BrandDetailsComponent implements OnInit {
  isLoading = false;
  isClone = false;
  pendingValue: any;

  get id() {
    return this.activatedRoute.snapshot.paramMap.get('id');
  }

  constructor(
    private brandService: BrandService,
    private activatedRoute: ActivatedRoute,
  ) {}

  ngOnInit() {
    this.getCampaignDetails();
  }

  getCampaignDetails() {
    console.log('Fetching details for id:', this.id);
    this.isLoading = true;
    this.brandService.getBrands(this.id)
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