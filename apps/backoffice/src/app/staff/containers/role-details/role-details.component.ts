import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { StaffService } from '@bo/core/services/data/staff.service';
import { HeaderService } from '@bo/core/services/header.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-role-details',
  templateUrl: './role-details.component.html',
  styleUrls: ['./role-details.component.scss']
})
export class RoleDetailsComponent implements OnInit {

  get id() {
    return this.activatedRoute.snapshot.paramMap.get('id');
  }

  isLoading = false;
  pendingValue: any = {};

  constructor(
    private header: HeaderService,
    private activatedRoute: ActivatedRoute,
    private staffService: StaffService
  ) { }

  ngOnInit() {
    this.header.title = 'staff.roles';
    this.isLoading = true;
    
    this.staffService.getRoleDetails(this.id)
      .pipe(
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (res) => {
          if (res && res['data'] && res && res['data']['role']) {
            this.pendingValue = res['data']['role'];
          } else {
            console.error('Không tìm thấy role hoặc có lỗi:', res.msg);
          }
        },
        error: (err) => {
          console.error('Lỗi gọi API:', err);
        }
      });

  }

}
