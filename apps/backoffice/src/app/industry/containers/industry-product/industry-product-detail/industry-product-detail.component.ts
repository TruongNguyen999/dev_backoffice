import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IndustryProductStatus, IndustryProductStatusOptions, IndustryProductAction } from '@bepos/models-v1';
import { HeaderService } from '@bo/core/services/header.service';
import { IndustryService } from '@bo/core/services/data';
import { AppContext } from '@bo/core/services/app-context.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

@Component({
    selector: 'be-industry-product-detail',
    templateUrl: './industry-product-detail.component.html',
    styleUrls: ['./industry-product-detail.component.scss'],
})
export class IndustryProductDetailComponent implements OnInit, OnDestroy {
    private destroy$ = new Subject<void>();

    isLoading = false;
    currentId: string | null = null;
    productData: any = null;

    // Image preview
    previewVisible = false;
    previewImage: string = '';

    // Default image
    defaultImage = '/assets/img/no-product-image.png';

    // Field name mappings for change history
    private fieldNameMap: Record<string, string> = {
        'name': 'name',
        'sku': 'sku',
        'barcode': 'barcode',
        'group_id': 'group_id',
        'unit_id': 'unit_id',
        'tax_id': 'tax_id',
        'images': 'images',
        'status': 'status'
    };

    constructor(
        private headerService: HeaderService,
        private route: ActivatedRoute,
        private router: Router,
        private industryService: IndustryService,
        private transloco: TranslocoService,
        private message: NzMessageService,
        private appContext: AppContext
    ) { }

    ngOnInit(): void {
        this.headerService.title = 'industry_product.detail';

        // Get ID from route params
        this.route.params
            .pipe(takeUntil(this.destroy$))
            .subscribe(params => {
                if (params && params.id) {
                    this.currentId = params.id;
                    this.loadProductDetail();
                } else {
                    this.message.error('Không tìm thấy ID sản phẩm');
                    this.router.navigate(['/industry/products']);
                }
            });
    }

    ngOnDestroy(): void {
        this.headerService.title = '';
        this.destroy$.next();
        this.destroy$.complete();
    }

    private loadProductDetail(): void {
        if (!this.currentId) return;

        this.isLoading = true;

        this.industryService.getProductById(this.currentId)
            .pipe(
                finalize(() => this.isLoading = false),
                takeUntil(this.destroy$)
            )
            .subscribe({
                next: (response) => {
                    if (response && response.error === 0 && response.data) {
                        this.productData = response.data;
                        
                        // Data loaded successfully
                    } else {
                        this.message.error('Không thể tải thông tin sản phẩm');
                        this.router.navigate(['/industry/products']);
                    }
                },
                error: (error) => {
                    console.error('Error loading product detail:', error);
                    this.message.error('Có lỗi xảy ra khi tải thông tin sản phẩm');
                    this.router.navigate(['/industry/products']);
                }
            });
    }

    // Permission checking methods
    canEditItem(): boolean {
        return true; // Allow editing all items regardless of company_id
    }

    // Navigation methods
    onEdit(): void {
        if (this.currentId) {
            this.router.navigate(['/industry/products/update', this.currentId]);
        }
    }

    onBack(): void {
        this.router.navigate(['/industry/products']);
    }

    // Inspection methods (same as list component)
    isInspected(): boolean {
        if (!this.productData) return false;
        return this.productData.status === IndustryProductStatus.INSPECTED;
    }

    onConfirmInspect(): void {
        if (!this.currentId) {
            this.message.error(this.transloco.translate('errors.invalid_id'));
            return;
        }

        this.isLoading = true;
        this.industryService.confirmInspectProduct(this.currentId).subscribe({
            next: (res) => {
                if (res && res.error === 0) {
                    this.message.success(
                        this.transloco.translate('industry_product.confirm_inspect_success')
                    );
                    // Reload data to get updated status
                    this.loadProductDetail();
                } else {
                    const errorMsg = res && res.msg
                        ? this.transloco.translate(res.msg)
                        : this.transloco.translate('industry_product.confirm_inspect_failed');
                    this.message.error(errorMsg);
                    this.isLoading = false;
                }
            },
            error: (error) => {
                console.error('Confirm inspect error:', error);
                this.message.error(
                    this.transloco.translate('industry_product.confirm_inspect_failed')
                );
                this.isLoading = false;
            }
        });
    }

    onCancelInspect(): void {
        if (!this.currentId) {
            this.message.error(this.transloco.translate('errors.invalid_id'));
            return;
        }

        this.isLoading = true;
        this.industryService.cancelInspectProduct(this.currentId).subscribe({
            next: (res) => {
                if (res && res.error === 0) {
                    this.message.success(
                        this.transloco.translate('industry_product.cancel_inspect_success')
                    );
                    // Reload data to get updated status
                    this.loadProductDetail();
                } else {
                    const errorMsg = res && res.msg
                        ? this.transloco.translate(res.msg)
                        : this.transloco.translate('industry_product.cancel_inspect_failed');
                    this.message.error(errorMsg);
                    this.isLoading = false;
                }
            },
            error: (error) => {
                console.error('Cancel inspect error:', error);
                this.message.error(
                    this.transloco.translate('industry_product.cancel_inspect_failed')
                );
                this.isLoading = false;
            }
        });
    }

    // Image methods
    openPreview(imageUrl: string): void {
        this.previewImage = imageUrl;
        this.previewVisible = true;
    }

    handleImageError(event: Event): void {
        (event.target as HTMLImageElement).src = this.defaultImage;
    }

    // Helper methods for displaying data
    getGroupName(): string {
        if (this.productData && this.productData.group_name) {
            return this.productData.group_name;
        }
        return this.productData && this.productData.group_id ? this.productData.group_id : '';
    }

    getStatusLabel(status: string): string {
        if (!status) return '';
        return IndustryProductStatusOptions.getLabelKey(status);
    }

    hasImages(): boolean {
        return this.productData &&
            this.productData.images &&
            Array.isArray(this.productData.images) &&
            this.productData.images.length > 0;
    }

    getImages(): string[] {
        if (this.hasImages()) {
            return this.productData.images;
        }
        return [];
    }

    getFormattedDateTime(dateString: string): string {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            const timeStr = date.toLocaleTimeString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit'
            });
            const dateStr = date.toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
            return `${timeStr} - ${dateStr}`;
        } catch (error) {
            return dateString;
        }
    }

    getStatusClass(status: string): string {
        return `status-${status || 'unknown'}`;
    }

    // Get change history from API data
    getChangeHistory(): any[] {
        if (!this.productData || !this.productData.change_history) {
            return [];
        }
        return this.productData.change_history || [];
    }

    // Get action description based on action type
    getActionDescription(action: string): string {
        switch (action) {
            case IndustryProductAction.CREATE:
                return this.transloco.translate('industry_product.action.create');
            case IndustryProductAction.UPDATE:
                return this.transloco.translate('industry_product.action.update');
            case IndustryProductAction.DELETE:
                return this.transloco.translate('industry_product.action.delete');
            case IndustryProductAction.CONFIRM_INSPECT:
                return this.transloco.translate('industry_product.action.confirm_inspect');
            case IndustryProductAction.CANCEL_INSPECT:
                return this.transloco.translate('industry_product.action.cancel_inspect');
            default:
                return action;
        }
    }

    // Get field label from translation
    getFieldLabel(fieldName: string): string {
        const translationKey = this.fieldNameMap[fieldName] || fieldName;
        
        // Try multiple translation paths
        let translatedValue = this.transloco.translate(`industry_product.${translationKey}`);
        
        // If industry-specific translation doesn't exist, try generic
        if (translatedValue === `industry_product.${translationKey}`) {
            translatedValue = this.transloco.translate(translationKey);
        }
        
        // If still no translation, return the key as fallback
        if (translatedValue === translationKey) {
            return translationKey;
        }
        
        return translatedValue;
    }

    // Format change details for display
    formatChangeDetails(details: any[]): string[] {
        if (!details || !Array.isArray(details)) {
            return [];
        }

        return details.map(detail => {
            const fieldLabel = this.getFieldLabel(detail.value_name);
            const oldValue = detail.old_display_value || detail.old_value || '';
            const newValue = detail.new_display_value || detail.new_value || '';
            return `${fieldLabel}: ${oldValue} → ${newValue}`;
        });
    }

    // Safe property access helpers (thay thế optional chaining)
    safeGet(obj: any, path: string, defaultValue: any = ''): any {
        if (!obj) return defaultValue;

        return path.split('.').reduce((current, key) => {
            return (current && current[key] !== undefined && current[key] !== null)
                ? current[key]
                : defaultValue;
        }, obj);
    }

    hasProperty(obj: any, prop: string): boolean {
        return obj && obj.hasOwnProperty(prop) && obj[prop] !== null && obj[prop] !== undefined;
    }

    getBusinessFieldLabel(businessField: string): string {
        // Placeholder for business field label - replace with actual implementation
        return businessField || '';
    }

    getParentName(): string {
        if (this.productData && this.productData.parent_name) {
            return this.productData.parent_name;
        }
        return this.productData && this.productData.parent_id ? this.productData.parent_id : '';
    }
}