import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { IMenu } from '@bo/core/models/menu';

@Component({
  selector: 'be-side-nav',
  templateUrl: './side-nav.component.html',
  styleUrls: ['./side-nav.component.scss'],
})
export class SideNavComponent implements OnInit, OnChanges {
  @Input()
  menus: IMenu[] = [];

  @Input()
  mode: 'vertical' | 'horizontal' | 'inline' = 'vertical';

  @Input()
  isCollapsed = false;

  constructor() {}

  ngOnInit() {}

  ngOnChanges(changes: SimpleChanges): void {
    if ('menus' in changes) {
      this.menus = this.filterMenus(this.menus);

      const isMultiple = this.menus.find(
        menu =>
          menu && Array.isArray(menu.children) && menu.children.length > 0,
      );
      if (isMultiple) {
        this.mode = 'vertical';
      }
    }
  }

  filterMenus(menus: any[]): any[] {
    return menus
      .filter(menu => menu && !menu.hide)
      .map(menu => {
        const children = this.filterMenus(menu.children || []);
        return { ...menu, children: children.length ? children : undefined };
      });
  }
}
