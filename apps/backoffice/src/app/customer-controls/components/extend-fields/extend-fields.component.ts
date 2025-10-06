import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ICustomerExtendedFields } from '@bo/core/models/crm';
import { CrmService } from '@bo/core/services/data';

@Component({
  selector: 'be-extend-fields',
  templateUrl: './extend-fields.component.html',
  styleUrls: ['./extend-fields.component.scss']
})
export class ExtendFieldsComponent implements OnInit {

  @Input() formGroup: FormGroup;

  extendedFields: ICustomerExtendedFields;
  isLoading = false;

  constructor(
    private crmService: CrmService
  ) { }

  ngOnInit() {
    // this.crmService.getCustomerExtraFields()
    //   .subscribe((extendFields) => {
    //     this.extendedFields = extendFields;
    //   })
  }

}
