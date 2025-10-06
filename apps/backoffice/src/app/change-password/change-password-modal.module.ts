// change-password-modal.module.ts
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ChangePasswordModalComponent } from './change-password-modal.component';

@NgModule({
  declarations: [ChangePasswordModalComponent],
  imports: [CommonModule, ReactiveFormsModule],
  exports: [ChangePasswordModalComponent], // <-- Cho phép module khác sử dụng
})
export class ChangePasswordModalModule {}
