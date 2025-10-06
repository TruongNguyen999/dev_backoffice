export interface IOnlineBookingIdReq {
  id?: string;
  site_id?: string;
}

export interface IOnlineBookingBookingsReq extends IOnlineBookingIdReq {
  site_id?: string;
  date?: number;
}

export interface IOnlineBookingSaveReq {
  id?: string;
  site_id?: string;
  notes?: string;
  start_date?: number;
  start_time?: number;
  items?: {
    name?: string;
    product_id?: string;
    quantity?: number;
    price?: number;
    is_option_group?: 0 | 1;
    type?: string;
    modifiers?: IOBItemModifier[];
    options?: IOBItemOption[];
  }[];
  client?: {
    first_name?: string;
    email?: string;
    phone_number?: string;
    address?: string;
    suburb?: string;
    city?: string;
    state?: string;
    postcode?: string;
    marketing_allowed?: number;
  }
}

export enum ONLINE_BOOKING_FLOWS {
  BOOKING = 'booking',
  ORDER = 'order'
}

export interface IOBCompany {
  encrypted_id?: string;
  id?: string;
  name?: string;
  logo_url?: string;
  country_code?: string;
  currency_code?: string;
  contact_email?: string;
  contact_phone?: string;
  booking_settings?: {
    allow_client_select_staff?: number;
    book_up_to?: number;
    book_no_more_than?: number;
    cancel_up_to?: number;
    notes?: string;
    info?: any;
    theme?: string;
    appreciation_image?: string;
    required_address?: 0 | 1
  };
  allow_online_booking?: 0 | 1
}

export enum ONLINE_BOOKING_SCREENS {
  LOCATION = 'LOCATION',
  PRODUCT = 'PRODUCT',
  SCHEDULE = 'SCHEDULE',
  TICKET = 'TICKET',
  CUSTOMER_INFO = 'CUSTOMER_INFO',
  FINISH = 'FINISH'
}

export interface IOBSite {
  id: string;
  name: string;
  address: string;
  search_text: string;
  location: IOBLocation;
  gg_place_id: string;
  contact_phone: string;
  business_hours: IOBBusinessHours;
}

export interface IOBLocation {
  g: string;
  l: number[];
}

export interface IOBBusinessHours {
  [key: string]: IOBBusinessHour;
}

export interface IOBBusinessHour {
  closed: number;
  closing_time: number;
  opening_time: number;
}

export interface IOBCategory {
  id?: string;
  name?: string;
  abbreviation?: string;
  color?: string;
  num_of_products?: number;
}

export interface IOBProduct {
  id: string;
  name: string;
  duration: number;
  price: number;
  abbreviation: string;
  color?: string;
  image_url?: string;
  categories?: string[];
  employee_id?: string;
  // available_at_all_sites?: number;
  // available_at_sites?: string[],
  // same_price_for_all_sites?: number;
  // price_for_sites?: {
  //   [siteId: string]: number
  // },
  type?: string;
  has_variants?: 0 | 1,
  variant_parent_id?: string,
  variants?: string[],
  variant_names?: string,
  variant_values?: string,
  quantity?: number,
  is_option_group?: 0 | 1,
  option_groups?: string[]
}

export interface IOBImage {
  id: string;
  active?: number;
  photo_url: string;
  sort_order?: number;
}

export interface IOBBooking {
  employee_id: string;
  start_date: number;
  estimated_end_date: number;
}

export interface IOBOptionGroup {
  id?: string;
  name?: string;
  max_selection?: number;
  min_selection?: number;
  options?: IOBOptionGroupItem[];
}

export interface IOBOptionGroupItem {
  order?: number;
  product_id?: string;
  product?: IOBProduct;
  price?: number;
  selected?: boolean;
}

export interface IOBItem {
  name?: string;
  variant_values?: string;
  product_id?: string;
  quantity?: number;
  price?: number;
  is_option_group?: 0 | 1,
  modifiers?: IOBItemModifier[],
  options?: IOBItemOption[],
  type?: string;

  totalPrice?: number;
  modifierNames?: string;
  optionNames?: string;
}

export interface IOBItemModifier {
  product_id?: string;
  name?: string;
  price?: number;
  type?: string;
}

export interface IOBItemOption {
  product_id?: string;
  name?: string;
  price?: number;
  quantity?: number;
  option_group_id?: string;
  option_parent_id?: string;
  type?: string;
}

export interface IOBTime {
  time?: number;
  status?: OB_TIME_STATUS
}

export enum OB_TIME_STATUS {
  AVAILABLE = 'available',
  NOT_AVAILABLE = 'not_available',
  SELECTED = 'selected'
}

export enum OB_SESSIONS {
  MORNING = 'morning',
  AFTERNOON = 'afternoon',
  EVENING = 'evening'
}

export const onlineBookingThemes = [
  { key: 'default', label: 'Lotus (#fc287a)', color: '#fc287a' },
  { key: 'color-1', label: 'LyLy (#48a196)', color: '#48a196' },
  { key: 'color-2', label: 'Delphinium (#cfac84)', color: '#cfac84' },
  { key: 'color-3', label: 'Hydeangea (#22b2d4)', color: '#22b2d4' },
  { key: 'color-4', label: 'Cactus (#456e52)', color: '#456e52' },
  { key: 'color-5', label: 'Rose (#f40c4a)', color: '#f40c4a' },
  { key: 'color-6', label: 'Lavender (#70104f)', color: '#70104f' },
  { key: 'color-7', label: 'Reginae (#ff6e00)', color: '#ff6e00' },
  { key: 'color-8', label: 'Sun Flower (#f9ca0b)', color: '#f9ca0b' },
  { key: 'color-9', label: 'Blue Biottle (#0e4d92)', color: '#0e4d92' },
  { key: 'color-10', label: 'Deacaena (#b63b3e)', color: '#b63b3e' },
  { key: 'color-11', label: 'Bougainvillea (#999999)', color: '#999999' },
];
