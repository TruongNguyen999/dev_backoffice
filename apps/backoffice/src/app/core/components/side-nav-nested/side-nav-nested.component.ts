import { Component, Input, OnInit } from '@angular/core';
import { IMenu } from '@bo/core/models/menu';

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'ul[be-side-nav-nested]',
  templateUrl: './side-nav-nested.component.html',
  styleUrls: ['./side-nav-nested.component.scss']
})
export class SideNavNestedComponent implements OnInit {
  @Input()
  menus: IMenu[] = [];
  @Input() level: number = 1;

  constructor() {
  }
  getClassNames(level: number, className?: string): string[] {
    const classes = [`menu-level-${level}`];
    if (className) {
      classes.push(className);
    }
    return classes;
  }
  ngOnInit() {
  }

}
