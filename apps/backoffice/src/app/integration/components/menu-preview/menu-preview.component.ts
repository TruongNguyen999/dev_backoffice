import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'be-menu-preview',
  templateUrl: './menu-preview.component.html',
  styleUrls: ['./menu-preview.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuPreviewComponent implements OnInit {

  @Input() isVisible = false;
  @Input() treeNodes = [];

  @Output() onCancel = new EventEmitter();

  constructor() {
  }

  ngOnInit() {
  }

}
