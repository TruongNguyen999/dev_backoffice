import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'be-online-button-config',
  templateUrl: './online-button-config.component.html',
  styleUrls: ['./online-button-config.component.scss'],
})
export class OnlineButtonConfigComponent implements OnInit {

  @Input() buttonText;
  @Input() buttonCodePreview;

  @Output() onSelectColor = new EventEmitter<string>();
  @Output() onButtonTextChange = new EventEmitter<string>();
  @Output() onCopyEmbeddedCode = new EventEmitter();

  colors = ['#FC287A', '#EB3800', '#FFC700', '#17CCB6', '#17CC75', '#82A6D2', '#070B0F', '#4A4A4A', '#666666', '#999999', '#C4C4C4', '#DDDDDD'];
  selectedColor = '#FC287A';

  constructor() {
  }

  ngOnInit() {
  }

  selectColor(color: string) {
    this.selectedColor = color;
    this.onSelectColor.emit(color);
  }

}
