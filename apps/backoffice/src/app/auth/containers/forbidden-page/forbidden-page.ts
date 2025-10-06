import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'be-403',
  template: `
    <div class="forbidden-page">
      <div class="content">
        <h1>403</h1>
        <h2>Access Forbidden</h2>
        <p>Bạn không có quyền truy cập trang này!</p>
        <div class="actions">
          <button nz-button nzType="primary" (click)="goBack()">
            <i nz-icon nzType="arrow-left"></i>
            Quay lại trang trước
          </button>
          <button nz-button nzType="default" (click)="goHome()">
            <i nz-icon nzType="home"></i>
            Về trang chủ
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .forbidden-page {
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f5f5f5;
    }
    .content {
      text-align: center;
      padding: 2rem;
    }
    h1 {
      font-size: 72px;
      color: #ff4d4f;
      margin-bottom: 0;
    }
    h2 {
      font-size: 24px;
      color: #262626;
      margin-bottom: 1rem;
    }
    p {
      color: #595959;
      margin-bottom: 2rem;
    }
    .actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
    }
    button {
      min-width: 120px;
    }
  `]
})
export class ForbiddenPageComponent {
  constructor(private router: Router) { }

  goBack() {
    window.history.back();
  }

  goHome() {
    this.router.navigate(['/dashboard']);
  }
}