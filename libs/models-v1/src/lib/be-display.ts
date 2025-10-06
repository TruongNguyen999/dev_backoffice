import { IPageRequest } from '@bepos/models-v1';
import { Options } from 'highcharts';

export interface ITimeClockReport extends IPageRequest {
  from: number;
  to: number;
  sites: string[];
  employees: string[];
}

export interface IFeedbackOverview extends IPageRequest {
  from: number;
  to: number;
  sites: string[];
  displays: string[];
}

export interface IFeedbackHistory extends IPageRequest {
  from: number;
  to: number;
  sites: string[];
  displays: string[];
}

export interface IFeedBackByQuestionsItem {
  id: string;
  title: string;
  answers: {
    title: string;
    question_id: string;
    count: number;
    percent: number;
  }[];
}
