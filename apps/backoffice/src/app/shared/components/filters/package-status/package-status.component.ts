import { Component, Input, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'be-package-status',
  templateUrl: './package-status.component.html',
  styleUrls: ['./package-status.component.scss']
})
export class PackageStatusComponent implements OnInit {
  @Input() control: FormControl;
  options = [
    { key: 'pending', label: 'pending' },
    { key: 'in-progress', label: 'in-progress' },
    { key: 'completed', label: 'completed' },
    { key: 'deactivate', label: 'deactivate' },
    { key: 'expired', label: 'expired' }
  ];

  constructor() { }

  ngOnInit() {
  }

}
