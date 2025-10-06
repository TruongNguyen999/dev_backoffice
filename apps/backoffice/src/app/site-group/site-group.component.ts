import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'be-site-group',
  templateUrl: './site-group.component.html',
  styleUrls: ['./site-group.component.scss'],
})
export class SiteGroupComponent implements OnInit {

  formGroup: FormGroup;

  constructor() {}

  ngOnInit() {}
}
