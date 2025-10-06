import { TABLE_DATA_TYPES } from '@bo/shared/models/table';

export interface IExportRequestBody {
  [key: string]: any;
  page?: number;
  size?: number;
  meta?: {
    file_name: string;
    sheets: ISheetData[]
  }
}

interface ISheetData {
  tabName: string;
  title: string;
  subTitle?: string;
  notes?: string;
  cols: ISheetColumn[],
  children?: {
    key: string
  },
  selector?: string;
}

interface ISheetColumn {
  header: string;
  name: string;
  type: TABLE_DATA_TYPES
}
