import { Component, OnInit } from '@angular/core';
import { UserInfo } from '@bepos/models-v1';
import { AppContext } from '@bo/core/services/app-context.service';

@Component({
  selector: 'be-products-group',
  templateUrl: './products-group.component.html',
  styleUrls: ['./products-group.component.scss'],
})
export class ProductsGroupComponent implements OnInit {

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
