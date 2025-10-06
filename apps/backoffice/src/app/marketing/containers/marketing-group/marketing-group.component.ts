import { Component, OnInit } from '@angular/core';
import { UserInfo } from '@bepos/models-v1';
import { AppContext } from '@bo/core/services/app-context.service';

@Component({
  selector: 'be-marketing-group',
  templateUrl: './marketing-group.component.html',
  styleUrls: ['./marketing-group.component.scss'],
})
export class MarketingGroupComponent implements OnInit {
  user: UserInfo;

  constructor(
    public context: AppContext,
  ) {
  }

  ngOnInit() {
    this.context.user$.subscribe(
      (user) => {
        this.user = user;
      },
    );
  }
}
