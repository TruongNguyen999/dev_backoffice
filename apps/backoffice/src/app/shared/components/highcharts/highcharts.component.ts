import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import * as Highcharts from 'highcharts';
import { Chart, Options } from 'highcharts';
import { Subject } from 'rxjs';
import { debounceTime, filter } from 'rxjs/operators';

@Component({
  selector: 'be-highcharts',
  templateUrl: './highcharts.component.html',
  styleUrls: ['./highcharts.component.scss']
})
export class HighchartsComponent implements OnInit, OnDestroy {
  @Input()
  get options(): Options {
    return this._options;
  }

  set options(value: Options) {
    this._options = value;
    this.reflowChart$.next();
  }

  Highcharts = Highcharts;

  reflowChart$ = new Subject();

  private _instance: Chart;
  private _options: Options;

  constructor() { }

  ngOnInit() {
    this.reflowChart$.pipe(
      filter(() => !!this._instance),
      debounceTime(100),
    ).subscribe(() => this._instance.reflow());

  }

  ngOnDestroy(): void {
    this.reflowChart$.complete();
  }

  onReceiveChartInstance(chart: Chart) {
    this._instance = chart;
    this.reflowChart$.next();
  }

}
