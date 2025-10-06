import {
  COMMISSION_APPLY_TYPES,
  COMMISSION_CALCULATED_BY,
  COMMISSION_CALCULATION_METHOD,
  REVENUE_CALCULATED_ON,
} from './staff';

export interface IPayroll {
  base_salary: string;
  code: string;
  full_name: string;
  id: string;
  job_title: string;
  matched: boolean;
  plan_ids: string[];
  plans: {
    [id: string]: {
      apply_type: COMMISSION_APPLY_TYPES;
      calculated_on_salary: boolean;
      calculation_by: COMMISSION_CALCULATED_BY,
      calculation_method: COMMISSION_CALCULATION_METHOD,
      id: string;
      individual?: {
        revenue: number;
        items: any[];
      };
      name: string;
      origin_id: string;
      revenue_calculated_by: REVENUE_CALCULATED_ON;
      products?: any[];
      sites?: any;
      all_sites?: {
        items: any[]
      };
    }
  },
  salesStats: { revenue: number, paid: number };
  total: string;
  total_commission_amount: string;
}
