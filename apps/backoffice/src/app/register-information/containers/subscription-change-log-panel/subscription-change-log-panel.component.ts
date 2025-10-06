import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, OnChanges } from '@angular/core';
import { Subscription } from 'rxjs';
import { RegistrationService } from '@bo/core/services/data/registration.service';
import { SubscriptionChangeAction, SubscriptionTypeOptions } from '@bepos/models-v1';

interface SubscriptionChangeDetail {
  id: string;
  change_id: string;
  value_name: string;
  old_value?: string | null;
  new_value?: string | null;
}

interface SubscriptionChange {
  id: string;
  subscription_id: string;
  action: string;
  created_at: string;
  modified_at: string;
  created_by_employee_id: string;
  modified_by_employee_id: string;
  details?: SubscriptionChangeDetail[];
}

@Component({
  selector: 'be-subscription-change-log-panel',
  templateUrl: './subscription-change-log-panel.component.html',
  styleUrls: ['./subscription-change-log-panel.component.scss']
})
export class SubscriptionChangeLogPanelComponent implements OnInit, OnDestroy, OnChanges {
  @Input() visible = false;
  @Input() subscriptionId: string;
  @Output() close = new EventEmitter<void>();

  changeLogs: SubscriptionChange[] = [];
  loading = false;
  private subscription: Subscription = new Subscription();

  constructor(private registrationService: RegistrationService) { }

  ngOnInit() {
    if (this.visible && this.subscriptionId) {
      this.loadChangeLogs();
    }
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  ngOnChanges() {
    if (this.visible && this.subscriptionId) {
      this.loadChangeLogs();
    }
  }

  loadChangeLogs() {
    this.loading = true;
    console.log('Loading change logs for subscription ID:', this.subscriptionId);

    const sub = this.registrationService.getSubscriptionChangeLogs(this.subscriptionId).subscribe({
      next: (response) => {
        console.log('Change logs response:', response);
        this.changeLogs = response.data || [];
        console.log('Processed change logs:', this.changeLogs);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading change logs:', error);
        this.changeLogs = [];
        this.loading = false;
      }
    });

    this.subscription.add(sub);
  }

  onClose() {
    this.close.emit();
  }

  getActionDescription(action: string): string {
    switch (action) {
      case SubscriptionChangeAction.CREATE:
        return 'đã tạo gói dịch vụ';
      case SubscriptionChangeAction.UPDATE:
        return 'đã cập nhật gói dịch vụ';
      default:
        return 'đã thực hiện hành động';
    }
  }

  getFormattedDateTime(dateTime: string): string {
    if (!dateTime) return '';

    try {
      const date = new Date(dateTime);
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();

      return `${hours}:${minutes} - ${day}/${month}/${year}`;
    } catch (error) {
      return dateTime;
    }
  }

  getFieldLabel(fieldName: string): string {
    switch (fieldName) {
      case 'type':
        return 'Loại gói';
      case 'end_date':
        return 'Ngày hết hạn';
      case 'user_limit':
        return 'Giới hạn người dùng';
      case 'unit_limit':
        return 'Giới hạn đơn vị';
      default:
        return fieldName;
    }
  }

  formatValue(fieldName: string, value: string): string {
    if (!value || value === 'null') return '';

    switch (fieldName) {
      case 'type':
        return SubscriptionTypeOptions.getLabel(value) || value;
      case 'end_date':
        try {
          const date = new Date(value);
          const day = date.getDate().toString().padStart(2, '0');
          const month = (date.getMonth() + 1).toString().padStart(2, '0');
          const year = date.getFullYear();
          const hours = date.getHours().toString().padStart(2, '0');
          const minutes = date.getMinutes().toString().padStart(2, '0');
          return `${day}/${month}/${year} ${hours}:${minutes}`;
        } catch (error) {
          return value;
        }
      case 'user_limit':
      case 'unit_limit':
        return value === '-1' ? 'Không giới hạn' : value;
      default:
        return value;
    }
  }
}