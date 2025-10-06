import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { StaffService } from '@bo/core/services/data/staff.service';

@Component({
  selector: 'be-select-commision',
  templateUrl: './select-commision.component.html',
  styleUrls: ['./select-commision.component.scss']
})
export class SelectCommisionComponent implements OnInit {
  @Input() createStaffForm: FormGroup;

  constructor(private fb: FormBuilder) { }

  defaultCommission = this.fb.group({
    name:'',
    commissionId:null
  })
  
  ngOnInit() {}

  get commissionList() {
    return this.createStaffForm.get('commissions') as FormArray;
  }
}
