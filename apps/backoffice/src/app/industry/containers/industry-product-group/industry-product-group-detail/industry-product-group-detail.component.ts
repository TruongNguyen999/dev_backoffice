import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BusinessFieldOptions, IndustryProductGroupStatus, IndustryProductGroupStatusOptions, IndustryProductGroupAction } from '@bepos/models-v1';
import { HeaderService } from '@bo/core/services/header.service';
import { IndustryService } from '@bo/core/services/data';
import { AppContext } from '@bo/core/services/app-context.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

@Component({
    selector: 'be-industry-product-group-detail',
    templateUrl: './industry-product-group-detail.component.html',
    styleUrls: ['./industry-product-group-detail.component.scss'],
})
export class IndustryProductGroupDetailComponent implements OnInit, OnDestroy {
    private destroy$ = new Subject<void>();

    isLoading = false;
    currentId: string | null = null;
    productGroupData: any = null;

    // Image preview
    previewVisible = false;
    previewImage: string = '';

    // Image gallery preview
    imageGalleryVisible = false;
    imageGalleryList: string[] = [];
    imageGalleryTitle: string = '';

    // Default image
    defaultImage = '/assets/img/no-product-image.png';

    // Field name mappings for change history
    private fieldNameMap: Record<string, string> = {
        'business_field': 'business_field',
        'code': 'code',
        'images': 'images',
        'name': 'name',
        'parent_id': 'parent_id',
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
        this.headerService.title = 'industry_product_group.detail';

        // Get ID from route params
        this.route.params
            .pipe(takeUntil(this.destroy$))
            .subscribe(params => {
                if (params && params.id) {
                    this.currentId = params.id;
                    this.loadProductGroupDetail();
                } else {
                    this.message.error('Không tìm thấy ID nhóm sản phẩm');
                    this.router.navigate(['/industry/product-groups']);
                }
            });
    }

    ngOnDestroy(): void {
        this.headerService.title = '';
        this.destroy$.next();
        this.destroy$.complete();
    }

    private loadProductGroupDetail(): void {
        if (!this.currentId) return;

        this.isLoading = true;

        this.industryService.getById(this.currentId)
            .pipe(
                finalize(() => this.isLoading = false),
                takeUntil(this.destroy$)
            )
            .subscribe({
                next: (response) => {
                    if (response && response.error === 0 && response.data) {
                        this.productGroupData = response.data;
                        console.log('Product group data:', this.productGroupData);

                        // Data loaded successfully
                    } else {
                        this.message.error('Không thể tải thông tin nhóm sản phẩm');
                        this.router.navigate(['/industry/product-groups']);
                    }
                },
                error: (error) => {
                    console.error('Error loading product group detail:', error);
                    this.message.error('Có lỗi xảy ra khi tải thông tin nhóm sản phẩm');
                    this.router.navigate(['/industry/product-groups']);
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
            this.router.navigate(['/industry/product-groups/update', this.currentId]);
        }
    }

    onBack(): void {
        this.router.navigate(['/industry/product-groups']);
    }

    // Inspection methods (same as list component)
    isInspected(): boolean {
        if (!this.productGroupData) return false;
        return this.productGroupData.status === IndustryProductGroupStatus.INSPECTED;
    }

    onConfirmInspect(): void {
        if (!this.currentId) {
            this.message.error(this.transloco.translate('errors.invalid_id'));
            return;
        }

        this.isLoading = true;
        this.industryService.confirmInspect(this.currentId).subscribe({
            next: (res) => {
                if (res && res.error === 0) {
                    this.message.success(
                        this.transloco.translate('industry_product_group.confirm_inspect_success')
                    );
                    // Reload data to get updated status
                    this.loadProductGroupDetail();
                } else {
                    const errorMsg = res && res.msg
                        ? this.transloco.translate(res.msg)
                        : this.transloco.translate('industry_product_group.confirm_inspect_failed');
                    this.message.error(errorMsg);
                    this.isLoading = false;
                }
            },
            error: (error) => {
                console.error('Confirm inspect error:', error);
                this.message.error(
                    this.transloco.translate('industry_product_group.confirm_inspect_failed')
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
        this.industryService.cancelInspect(this.currentId).subscribe({
            next: (res) => {
                if (res && res.error === 0) {
                    this.message.success(
                        this.transloco.translate('industry_product_group.cancel_inspect_success')
                    );
                    // Reload data to get updated status
                    this.loadProductGroupDetail();
                } else {
                    const errorMsg = res && res.msg
                        ? this.transloco.translate(res.msg)
                        : this.transloco.translate('industry_product_group.cancel_inspect_failed');
                    this.message.error(errorMsg);
                    this.isLoading = false;
                }
            },
            error: (error) => {
                console.error('Cancel inspect error:', error);
                this.message.error(
                    this.transloco.translate('industry_product_group.cancel_inspect_failed')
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
    getBusinessFieldLabel(businessField: string): string {
        if (!businessField) return '';
        return BusinessFieldOptions.getLabel(businessField);
    }

    getStatusLabel(status: string): string {
        if (!status) return '';
        return IndustryProductGroupStatusOptions.getLabelKey(status);
    }

    getParentName(): string {
        // TODO: Implement logic to get parent name from parent_id
        // You might need to call an API or maintain a lookup map
        if (this.productGroupData && this.productGroupData.parent_id) {
            return this.productGroupData.parent_name; // For now, just return the ID
        }
        return '';
    }

    hasImages(): boolean {
        return this.productGroupData &&
            this.productGroupData.images &&
            Array.isArray(this.productGroupData.images) &&
            this.productGroupData.images.length > 0;
    }

    getImages(): string[] {
        if (this.hasImages()) {
            return this.productGroupData.images;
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
        if (!this.productGroupData || !this.productGroupData.change_history) {
            return [];
        }
        return this.productGroupData.change_history || [];
    }

    // Get action description based on action type
    getActionDescription(action: string): string {
        switch (action) {
            case IndustryProductGroupAction.CREATE:
                return this.transloco.translate('industry_product_group.action.create');
            case IndustryProductGroupAction.UPDATE:
                return this.transloco.translate('industry_product_group.action.update');
            case IndustryProductGroupAction.DELETE:
                return this.transloco.translate('industry_product_group.action.delete');
            case IndustryProductGroupAction.CONFIRM_INSPECT:
                return this.transloco.translate('industry_product_group.action.confirm_inspect');
            case IndustryProductGroupAction.CANCEL_INSPECT:
                return this.transloco.translate('industry_product_group.action.cancel_inspect');
            default:
                return action;
        }
    }

    // Get field label from translation
    getFieldLabel(fieldName: string): string {
        const translationKey = this.fieldNameMap[fieldName] || fieldName;

        // Try multiple translation paths
        let translatedValue = this.transloco.translate(`industry_product_group.${translationKey}`);

        // If industry-specific translation doesn't exist, try generic
        if (translatedValue === `industry_product_group.${translationKey}`) {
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

    // Check if a field is an image field
    isImageField(fieldName: string): boolean {
        return fieldName === 'images';
    }

    // Parse image array from JSON string
    parseImageArray(imageValue: string): string[] {
        if (!imageValue) return [];

        try {
            const parsed = JSON.parse(imageValue);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.error('Error parsing image array:', error);
            return [];
        }
    }

    // Open image gallery preview
    openImageGallery(imageValue: string, title: string): void {
        const images = this.parseImageArray(imageValue);
        if (images.length > 0) {
            this.imageGalleryList = images;
            this.imageGalleryTitle = title;
            this.imageGalleryVisible = true;
        }
    }

    // Close image gallery
    closeImageGallery(): void {
        this.imageGalleryVisible = false;
        this.imageGalleryList = [];
        this.imageGalleryTitle = '';
    }

    // Open single image preview from gallery
    openImageFromGallery(imageUrl: string): void {
        this.previewImage = imageUrl;
        this.previewVisible = true;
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
}