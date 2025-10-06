import { Component, Input, OnInit } from '@angular/core';
import { ICellData, TABLE_DATA_TYPES } from '@bo/shared/models/table';

@Component({
  // tslint:disable-next-line:component-selector
  selector: '[beRenderCell]',
  templateUrl: './render-cell.component.html',
  styleUrls: ['./render-cell.component.scss']
})
export class RenderCellComponent implements OnInit {
  @Input() beRenderCell: ICellData = {} as ICellData;
  TABLE_DATA_TYPES = TABLE_DATA_TYPES;

  @Input() hasTooltip = false;

  constructor() {}

  ngOnInit() {
  }

  onImageError(event){
    event.target.src = '/assets/img/no-product-image.png';
  }
}
