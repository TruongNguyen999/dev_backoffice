export interface IMobileSetting {
  id: string;
  booking_allow_products: number | undefined;
  booking_allow_services: number | undefined;
  be_connect_theme: {
    primary_color: string;
    accent_color: string;
    header_colors: string[];
  };
  news_url: string;
}
