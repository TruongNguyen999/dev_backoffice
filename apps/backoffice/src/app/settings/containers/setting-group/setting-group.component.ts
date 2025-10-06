import { Component, OnDestroy, OnInit } from '@angular/core';
import { HeaderService } from '@bo/core/services/header.service';

@Component({
  selector: 'be-setting-group',
  templateUrl: './setting-group.component.html',
  styleUrls: ['./setting-group.component.scss'],
})
export class SettingGroupComponent implements OnInit, OnDestroy {

  constructor(
    private header: HeaderService,
  ) {
  }

  ngOnInit() {
    this.header.title = 'settings';
  }

  ngOnDestroy() {
    this.header.title = '';
  }
}
