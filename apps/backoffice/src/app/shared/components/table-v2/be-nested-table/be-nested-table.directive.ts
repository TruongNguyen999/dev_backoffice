import { Directive } from '@angular/core';
import { ColComponent } from '@bepos/web-ui';

@Directive({ selector: '[beParentCol]' })
export class ParentColTemplate extends ColComponent {
  constructor() {
    super();
  }
}

@Directive({ selector: '[beChildCol]' })
export class ChildColTemplate extends ColComponent {
  constructor() {
    super();
  }
}
