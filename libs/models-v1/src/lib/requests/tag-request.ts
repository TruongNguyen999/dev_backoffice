
export interface ITagRequest {
  company_id?: string;
  search_text?: string;
  limit?: number;
  type?: string;
  page?: number;
  size?: number;
}

export interface ITagListRequest extends ITagRequest {
  groups?: string[];
}
