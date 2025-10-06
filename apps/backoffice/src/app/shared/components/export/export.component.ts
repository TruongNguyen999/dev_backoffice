import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'be-export',
  templateUrl: './export.component.html',
  styleUrls: ['./export.component.scss']
})
export class ExportComponent implements OnInit {

  @Input() isLoading = false;
  @Input() label = 'export';
  @Input() disabled = false;
  @Output() excelExport = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }

  onExcelExport($event) {
    $event.preventDefault();
    this.excelExport.emit();
  }
}
