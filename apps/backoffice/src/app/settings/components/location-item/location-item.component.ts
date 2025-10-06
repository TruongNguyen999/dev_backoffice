import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'be-location-item',
  templateUrl: './location-item.component.html',
  styleUrls: ['./location-item.component.scss']
})
export class LocationItemComponent implements OnInit {

  @Input() index: number;
  @Input() name: string;
  @Input() address: string;
  @Input() isOpen: boolean;
  @Input() id: string;

  constructor() { }

  ngOnInit() {
  }

}
