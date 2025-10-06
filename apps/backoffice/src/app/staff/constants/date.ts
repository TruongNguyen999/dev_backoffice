export const apiDateFormat = 'd/M/yyyy';
export const ROLES_PAGES: any[] = [
  {
    url: 'create',
    btnCancel: true,
    btnSave: true,
    btnEdit: false,
    contents: 'Thêm mới vai trò',
  },
  {
    url: 'edit',
    btnCancel: true,
    btnSave: true,
    btnEdit: false,
    contents: 'Chỉnh sửa vai trò',
  },
  {
    url: 'detail',
    btnEdit: true,
    btnSave: false,
    btnCancel: false,
    contents: 'Chi tiết vai trò',
  },
];
export interface Roles {
  name: string,   
  module_id?: string,
  type?:string;
  isCheck?: boolean;
  children?: []
}
export interface permission {
  module_id?: string,
  sub_module_id?:string;
}
export const  platformOptions = [
    { label: 'POS App', value: 'app' },
    { label: 'POS Portal', value: 'portal' }
  ];
  
export const checkedOptions = [
  { label: 'Có quyền truy cập', value: true },
  { label: 'Không có quyền truy cập', value: false }
];

export const activeOptions = [
  { label: 'Tất cả trạng thái', value: '' },
  { label: 'Hoạt động', value: true },
  { label: 'Không hoạt động', value: false }
];
export const dataUpdate = {
    code:"",
    name: "",
    description: "",
    active:"",
    add_modules: [],
    except_modules: [],
    add_permissions: [],
    except_permissions: []
};