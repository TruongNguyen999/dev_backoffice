export interface IPageRequest {

  page?: number;
  size?: number;
  sort_direction?: string;
  sort_field?: string;
}

export interface ISearchRequestBody extends IPageRequest {
  search_text?: string;
  active?: boolean;
}