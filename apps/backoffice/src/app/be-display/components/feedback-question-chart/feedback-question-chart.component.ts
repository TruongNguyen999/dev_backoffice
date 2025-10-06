import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IFeedBackByQuestionsItem } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';
import { Options } from 'highcharts';
import { startWith } from 'rxjs/operators';

@Component({
  selector: 'be-feedback-question-chart',
  templateUrl: './feedback-question-chart.component.html',
  styleUrls: ['./feedback-question-chart.component.scss'],
})
export class FeedbackQuestionChartComponent implements OnInit {

  @Input() data: IFeedBackByQuestionsItem;
  @Input() noData;
  formGroup: FormGroup;
  chartData: Options;

  constructor(
    private fb: FormBuilder,
    private transloco: TranslocoService,
  ) {
  }

  ngOnInit() {
    this.formGroup = this.fb.group({
      byPercent: true,
    });

    this.formGroup.get('byPercent').valueChanges.pipe(
      startWith(this.formGroup.value),
    ).subscribe((byPercent) => {
      this.chartData = this.buildByQuestionChartOptions(byPercent);
    });
  }

  buildByQuestionChartOptions(byPercent: boolean): Options {
    const tooltipName = byPercent
      ? this.transloco.translate('percent')
      : this.transloco.translate('be_display.count');

    return {
      title: null,
      xAxis: {
        categories: this.data.answers.map(q => q.title),
      },
      yAxis: {
        title: null,
      },
      series: [
        {
          type: 'bar',
          showInLegend: false,
          data: this.data.answers.map(q => byPercent ? parseFloat(q.percent.toFixed(2)) : q.count),
          color: '#1677FF',
          dataLabels: {
            align: 'right',
            enabled: true,
            useHTML: true,
            color: '#fff',
            formatter() {
              return `${this.y}${byPercent ? '%' : ''}`;
            },
          },
        },
      ],
      tooltip: {
        followPointer: true,
        followTouchMove: true,
        useHTML: true,
        formatter() {
          return `<div>
              <span>${this.point.category}</span><br>
              <span style="font-weight: bold">${tooltipName}:</span>
              <span>${this.y}${byPercent ? '%' : ''}</span>
            </div>`;
        },
      },
    };
  }


}
