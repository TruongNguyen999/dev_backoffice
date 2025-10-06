import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SupplierService } from '@bo/core/services/data/supplier.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService, NzModalRef } from 'ng-zorro-antd';

@Component({
    selector: 'app-supplier-create-or-edit',
    templateUrl: './supplier-create-or-edit.component.html',
    styleUrls: ['./supplier-create-or-edit.component.scss']
})
export class SupplierCreateOrEditComponent implements OnInit {
    form: FormGroup;
    onSuccess: () => void; // Hàm callback để gọi sau khi thêm mới thành công

    constructor(
        private fb: FormBuilder,
        private supplierService: SupplierService,
        private message: NzMessageService,
        private transloco: TranslocoService,
        private modalRef: NzModalRef
    ) {
        this.form = this.fb.group({
            id: [null],
            code: [null],
            name: [null, Validators.required],
            phone: [null],
            fax: [null],
            email: [null],
            address: [null],
            zone: [null],
            tax_code: [null],
            notes: [null],
            active: [true],
            site: [null],
        });
    }

    ngOnInit(): void {
        // Initialize form or fetch data if needed
    }

    submitForm(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            this.message.error(this.transloco.translate('site.form_invalid'));
            return;
        }
        console.log('--------------------------Form submitted:', this.form.value);
        this.supplierService.create(this.form.value).subscribe({
            next: (response) => {
                this.message.success("Cập nhật thông tin nhà cung cấp thành công");
                if (this.onSuccess) {
                    this.onSuccess(); // Gọi callback để load lại dữ liệu
                }
                this.modalRef.close(); // Đóng modal sau khi thêm mới thành công
            },
            error: (error) => {
                this.message.error("Cập nhật thông tin nhà cung cấp thất bại");
            },
        });
    }
}
