export interface IAppointmentRequest {
  company_id?: string;
  categories: string[] | null;
  products: string[] | null;
  tags: string[] | null;
  sites: string[] | null;
  status: string[] | null;
  customer_groups: string[] | null;
  search_text: string | null;
  from?: number;
  to?: number;
  page?: number;
  size?: number;
  created_from?: number;
  created_to?: number;
}

export interface IAppointmentSetting {
  requiredAddress?: '0' | '1';
  notes?: string;
  bookingNoMoreThan?: number;
  info?: {
    instagram?: string;
    website?: string;
    facebook?: string;
    youtube?: string;
    thankyou?: string;
  };
  allowClientSelectStaff?: '0' | '1';
  cancelUpTo?: number;
  bookUpTo?: number
  theme?: string;
  bannerList?: {
    active: number;
    deleted: number;
    photo_url: string
  }[],
  appreciationImage: string;
}
