import { Directive, ElementRef, HostListener, OnInit } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appThousandSeparator]',
})
export class ThousandSeparatorDirective implements OnInit {
  constructor(private el: ElementRef, private control: NgControl) {}

  ngOnInit(): void {
    // Khi có giá trị từ patchValue → hiển thị format luôn
    if (this.control && this.control.valueChanges) {
      this.control.valueChanges.subscribe(val => {
        const safeVal = this.normalize(val);
        setTimeout(() => {
          this.el.nativeElement.value = this.formatWithCommas(safeVal);
        });
      });

      // Gán format ngay cả lần đầu nếu có giá trị ban đầu
      const initial = this.normalize(this.control.control.value);
      setTimeout(() => {
        this.el.nativeElement.value = this.formatWithCommas(initial);
      });
    }
  }

  @HostListener('input', ['$event'])
  onInput(event: any): void {
    let raw = this.el.nativeElement.value
      .replace(/,/g, '')
      .replace(/[^\d]/g, '');

    // Nếu người dùng xóa hết -> set rỗng
    if (raw === '') {
      if (this.control.control) {
        this.control.control.setValue(null, { emitEvent: false });
      }
      this.el.nativeElement.value = '';
      return;
    }

    let numericValue = parseInt(raw, 10);

    if (isNaN(numericValue) || numericValue < 0) {
      numericValue = 0;
    }

    if (this.control && this.control.control) {
      this.control.control.setValue(numericValue, { emitEvent: false });
    }

    setTimeout(() => {
      this.el.nativeElement.value = this.formatWithCommas(numericValue);
    });
  }

  private normalize(val: any): number {
    if (val === null || val === '' || val === undefined) return null;
    let n = parseInt(val, 10);
    return isNaN(n) || n < 0 ? 0 : n;
  }

  private formatWithCommas(value: number | string): string {
    if (value === null || value === '' || value === undefined) return '';
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
}
