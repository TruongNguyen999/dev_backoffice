import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NzModalRef } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { AuthService } from '@bo/core/services/data/auth.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-otp-modal',
  templateUrl: './otp-modal.component.html',
  styleUrls: ['./otp-modal.component.scss'],
})
export class OtpModalComponent implements OnInit, OnDestroy {
  @Input() userId!: string;
  @Input() email!: string;

  otpForm!: FormGroup;
  isLoading = false;
  obscurePassword = true;

  remainingSeconds = 300;
  countdownInterval: any;
  expired = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private modalRef: NzModalRef<OtpModalComponent>,
    private message: NzMessageService,
  ) {}

  ngOnInit(): void {
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.minLength(4)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
    this.startCountdown();
  }

  ngOnDestroy(): void {
    if (this.countdownInterval) clearInterval(this.countdownInterval);
  }

  private startCountdown(): void {
    if (this.countdownInterval) clearInterval(this.countdownInterval);

    this.expired = false;
    this.remainingSeconds = 300;
    this.countdownInterval = setInterval(() => {
      if (this.remainingSeconds <= 1) {
        clearInterval(this.countdownInterval);
        this.expired = true;
      } else {
        this.remainingSeconds--;
      }
    }, 1000);
  }

  formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  onSubmit(): void {
    if (this.otpForm.invalid) {
      Object.values(this.otpForm.controls).forEach(control => {
        control.markAsTouched();
        control.updateValueAndValidity();
      });
      this.message.error('Vui lòng nhập đầy đủ thông tin hợp lệ');
      return;
    }

    this.isLoading = true;
    const { otp, password } = this.otpForm.getRawValue();

    this.authService
      .approveRegisterRequest({
        user_id: this.userId,
        otp: otp,
        new_password: password,
      })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: res => {
          if (res.error === 0) {
            this.message.success('Xác thực OTP thành công!');
            this.modalRef.close({ verified: true });
          } else {
            this.message.error(res.msg || 'Xác thực OTP thất bại');
          }
        },
        error: err => {
          console.error('Verify OTP Error:', err);
          this.message.error(err.error.msg || 'Xác thực OTP thất bại');
        },
      });
  }

  onCancel(): void {
    this.modalRef.close({ verified: false });
  }

  onResendOtp(): void {
    this.authService.resendOtp(this.email).subscribe({
      next: res => {
        if (res.error === 0) {
          this.message.success('Đã gửi lại OTP!');
          this.startCountdown();
        } else {
          this.message.error(res.msg || 'Gửi lại OTP thất bại');
        }
      },
      error: () => this.message.error('Gửi lại OTP thất bại'),
    });
  }
}
