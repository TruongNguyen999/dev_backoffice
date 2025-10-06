import { PERMISSION } from '@bo/core/constants/permissions';

export interface IMenu {
  name: string;
  icon?: string;
  routerLink?: string | string[];
  children?: IMenu[];
  hide?: boolean;
  className?: string;
  permissions?: PERMISSION[];
  permissionKey?: string;
  superAdminOnly?: boolean;        // true nếu chỉ hiển thị cho super admin
  codePermissions?: string;
}
