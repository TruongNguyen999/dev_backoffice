import { IReportApiRequest } from '@bo/core/models';

export interface ISaveReminderParams {
  name: string;
  sites: string[] | null;
  time_shifts: [
    {
      type: string;
      duration: number
    }
  ];
  email_enabled: number;
  sms_enabled: number;
  inapp_enabled: number;
  email_content: string;
  sms_content: string;
  inapp_message_content: string;
  email_subject: string;
  inapp_message_title: string;
  active: number;
}


export interface IReminderReportParams extends IReportApiRequest {
  search_text: string;
  sites: string[];
  channels: string[];
  active: boolean;
}
