import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { OtpModalComponent } from './otp-modal.component'; // Import OtpModalComponent
import { finalize } from 'rxjs/operators';
import { AuthService } from '@bo/core/services/data/auth.service';

@Component({
  selector: 'app-sign-up',
  templateUrl: './sign-up.component.html',
  styleUrls: ['./sign-up.component.scss'],
})
export class SignUpComponent implements OnInit {
  signupForm!: FormGroup;
  currentSlide = 0;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private message: NzMessageService,
    private modalService: NzModalService, // For opening OTP modal
    private router: Router,
    private transloco: TranslocoService,
  ) {}

  ngOnInit(): void {
    this.signupForm = this.fb.group({
      phone: ['', [Validators.required, Validators.pattern(/^\d{10,11}$/)]],
      email: ['', [Validators.required, Validators.email]],
      storeName: ['', Validators.required],
      address: ['', Validators.required],
      subdomain: [
        '',
        [Validators.required, Validators.pattern(/^[a-z0-9\-]+$/)],
      ],
      industry: ['', Validators.required],
      businessType: ['', Validators.required],
      agree: [false, Validators.requiredTrue],
    });

    // Auto slide quote
    setInterval(() => {
      this.currentSlide = (this.currentSlide + 1) % 3;
    }, 5000); // 5s for each slide
  }
  private generatePassword(length: number = 8): string {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < length; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  setSlide(index: number): void {
    this.currentSlide = index;
  }

  onSubmit(): void {
    if (this.signupForm.invalid) {
      Object.values(this.signupForm.controls).forEach(control => {
        control.markAsTouched();
        control.updateValueAndValidity();
      });
      this.message.error(
        this.transloco.translate('signIn.errors.form_invalid'),
      );
      return;
    }

    this.isLoading = true;
    const formValue = this.signupForm.getRawValue();
    // Map form fields to backend expected fields
    const payload = {
      phone: formValue.phone,
      email: formValue.email,
      password: this.generatePassword(10),
      company_name: formValue.storeName, // Map storeName to company_name
      address: formValue.address,
      subdomain: formValue.subdomain,
      industry: formValue.industry,
      business_type: formValue.businessType, // Map businessType to business_type
      // Optional fields (set to null/undefined if not provided)
      first_name: 'Admin',
      mid_name: 'of',
      last_name: formValue.storeName,
      license_file: 'https://example.com/license.pdf',
    };
    console.log('Payload sent to API:', payload); // Debug payload

    this.authService
      .registerRequest(payload)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: response => {
          if (response.error === 0) {
            this.message.success(
              this.transloco.translate('signIn.success.registered'),
            );
            console.log('API Response:', response);
            // Open OTP modal
            this.openOtpModal(response.data);
          } else {
            this.message.error(
              response.msg ||
                this.transloco.translate('signIn.errors.register_failed'),
            );
          }
        },
        error: err => {
          console.error('Registration Error:', err);
          const errorMessage =
            err.error.msg ||
            this.transloco.translate('signIn.errors.register_failed');
          this.message.error(errorMessage);
        },
      });
  }

  private openOtpModal(userData: any): void {
    const modal = this.modalService.create({
      nzTitle: this.transloco.translate('signIn.otp.title'),
      nzContent: OtpModalComponent,
      nzComponentParams: { userId: userData.id, email: userData.email }, // Pass user ID and email to OTP modal
      nzFooter: null, // Customize if needed
    });

    modal.afterClose.subscribe(result => {
      if (result.verified) {
        this.message.success(this.transloco.translate('signIn.otp.verified'));
        this.router.navigateByUrl('/auth/sign-in');
      }
    });
  }
}
