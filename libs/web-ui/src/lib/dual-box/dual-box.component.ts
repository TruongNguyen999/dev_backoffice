import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import {
  Component,
  EventEmitter,
  HostBinding,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges
} from '@angular/core';
import { BoxChange, BoxItem, Options } from './models/dual-box';

const defaultOptions: Options = {
  boxes: []
};

@Component({
  selector: 'bo-dual-box',
  templateUrl: './dual-box.component.html',
  styleUrls: ['./dual-box.component.scss'],
})
export class DualBoxComponent implements OnInit, OnChanges {
  @Input() leftOptions = defaultOptions;
  @Input() rightOptions = defaultOptions;

  @Output() boxesChange = new EventEmitter<BoxChange>();

  @HostBinding('class.bo-dual-box') hostClazz = true;

  leftBoxes: BoxItem[] = [];
  rightBoxes: BoxItem[] = [];

  selectedLeftIndexes = [];
  selectedRightIndexes = [];

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    if ('leftOptions' in changes) {
      const left: Options = changes['leftOptions'].currentValue;
      this.leftBoxes = [];
      if (left && left.boxes) {
        this.leftBoxes = left.boxes.sort((a, b) => a.order - b.order).map(el => ({
          ...el,
          order: undefined
        }));
      }
    }

    if ('rightOptions' in changes) {
      const right: Options = changes['rightOptions'].currentValue;
      this.rightBoxes = [];
      if (right && right.boxes) {
        this.rightBoxes = right.boxes.sort((a, b) => a.order - b.order).map(el => ({
          ...el,
          order: undefined
        }));
      }
    }
  }

  ngOnInit() {}


  leftToRight() {
    let numberOfItemMoved = 0;
    this.selectedLeftIndexes.forEach((value, index) => {
      if (value) {
        transferArrayItem(this.leftBoxes, this.rightBoxes, (index - numberOfItemMoved), this.rightBoxes.length);
        numberOfItemMoved++;
      }
    });
    this.selectedLeftIndexes = [];
    this.emitEvent();
  }

  rightToLeft() {
    let numberOfItemMoved = 0;
    this.selectedRightIndexes.forEach((value, index) => {
      if (value) {
        transferArrayItem(this.rightBoxes, this.leftBoxes,  (index - numberOfItemMoved), this.leftBoxes.length);
        numberOfItemMoved++;
      }
    });
    this.selectedRightIndexes = [];
    this.emitEvent();
  }

  drop(event: CdkDragDrop<BoxItem[]>) {

    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      // event.container.data[event.previousIndex].order = event.previousIndex;
      // event.container.data[event.currentIndex].order = event.currentIndex;
    } else {
      const item = event.previousContainer.data[event.previousIndex];
      if (item.locked || item.disabled) {
        return;
      }
      transferArrayItem(event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex);
    }
    this.selectedLeftIndexes = [];
    this.selectedRightIndexes = [];
    this.emitEvent();
  }

  toggleSelectLeftPanel(item: BoxItem, index: number) {
    if (item.disabled || item.locked) {
      return;
    }
    if (this.selectedLeftIndexes[index]) {
      delete this.selectedLeftIndexes[index];
    } else {
      this.selectedLeftIndexes[index] = item;
    }

  }
  toggleSelectRightPanel(item: BoxItem, index: number) {
    if (item.disabled || item.locked) {
      return;
    }
    if (this.selectedRightIndexes[index]) {
      delete this.selectedRightIndexes[index];
    } else {
      this.selectedRightIndexes[index] = item;
    }
  }

  /**
   * emit event when boxes changed
   */
  private emitEvent() {
    this.boxesChange.emit({
      left: this.leftBoxes,
      right: this.rightBoxes
    });
  }
}
