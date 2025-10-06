import { Component, OnInit, OnDestroy, ViewChild, ElementRef, Input, QueryList, ViewChildren } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModuleService, PermissionService, ReferenceService } from '@bo/core/services/data';
import { Subject, Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { NzModalService } from 'ng-zorro-antd/modal';
import { IRowData, ITableColumn } from '@bo/shared/models/table';
import { finalize, takeUntil } from 'rxjs/operators';
import { ToastService } from '@bo/shared/services/toast.service';
import { dataUpdate, ROLES_PAGES, checkedOptions, activeOptions } from '@bo/staff/constants/date';
import { NzMessageService } from 'ng-zorro-antd';
import ErrorHandlerCustom from '@bo/core/http/error-handler-custom.intercepter';

interface Role {
  id: string;
  code: string;
  name: string;
  description?: string;
}

interface Module {
  id: string;
  code: string;
  name: string;
  platform?: string;
}

interface ModulePermissions {
  module_permission_id: string;
  module_id: string;
  module_name: string;
  module_platform: string;
  permission_id: string;
  permission_name: string;
  active?: boolean;
}

@Component({
  selector: 'be-edit-role',
  templateUrl: './edit-role.component.html',
  styleUrls: ['./edit-role.component.scss']
})

export class EditRoleComponent implements OnInit, OnDestroy {
  roleForm: FormGroup;
  modules: Module[] = [];
  role: Role = { id: '', code: '', name: '', description: '' };
  permissionsByModule: { [key: string]: { id: string; code: string; name: string; description: string }[] } = {};
  isLoading = false;
  private subscriptions: Subscription[] = [];
  roleId: string = '';

  @ViewChild('submitSection', { static: true }) submitSection!: ElementRef;

  rows: IRowData[] = [];
  existingPermissions: IRowData[] = [];
  page = 1;
  pageSize = 20;
  allColumns: ITableColumn[] = [];
  filterForm: FormGroup;
  destroyed$ = new Subject<void>();
  moduleCode: string;
  selectedPermissions: Set<string> = new Set();
  isAllChecked = false;
  isIndeterminate = false;
  moduleName: string;
  sidebarVisible = false;
  selectedPermission: any = null;
  permissionOptions: ModulePermissions[] = [];
  checkboxesDisabled = false;
  moduleOptions: Module[] = [];
  checkedOptions = checkedOptions;
  activeOptions= activeOptions;
  currentPage = ROLES_PAGES;
  permissionTitle = '';
  treeData = [];
  dataUpdate = dataUpdate;
  dataDefault = [];
  isSubmit:boolean = false;
  isPage = ''
  searchText: string = '';
  statusSelect = null;
  isOpen = false;

  constructor(
    private fb: FormBuilder,
    private moduleService: ModuleService,
    private permissionService: PermissionService,
    private route: ActivatedRoute,
    private router: Router,
    private modal: NzModalService,
    private toast: ToastService,
    private referenceService: ReferenceService,
    private message: NzMessageService,
  ) {
    this.roleId = this.route.snapshot.paramMap.get('id') || '';
    this.route.paramMap.subscribe(params => {
      this.roleId = params.get('id') || null || undefined;
      if (this.route.snapshot.routeConfig.path.includes('create')) {
        this.currentPage = this.currentPage.find(page => page.url === 'create');
      } else if (this.route.snapshot.routeConfig.path.includes('edit')) {
        this.checkboxesDisabled = false;
        this.isPage = this.currentPage.find(page => page.url === 'edit').url;
        this.getDetailRoleFindOne();
        this.currentPage = this.currentPage.find(page => page.url === 'edit');
      } else if (this.route.snapshot.routeConfig.path.includes('detail')) {
        this.checkboxesDisabled = true;
        this.currentPage = this.currentPage.find(page => page.url === 'detail');
        this.getDetailRoleFindOne();
      } else {
        this.currentPage = this.currentPage[0];
      }
    });
  }

  compareTrees(currentNodes: any[], originalNodes: any[]) {
    currentNodes.forEach((node, idx) => {
      const orig = originalNodes[idx]; 
      if (!orig) return;

      if (node.module_id) {
        const origCheck = !!orig.isCheck;
        const currCheck = !!node.isCheck;

        if (currCheck !== origCheck) {
          if (currCheck) {
            // chỉ add khi chưa có
            if (!this.add_modules.includes(node.module_id)) {
              this.add_modules.push(node.module_id);
            }
            // nếu lỡ có trong except thì gỡ
            this.except_modules = this.except_modules.filter(id => id !== node.module_id);
          } else {
            if (!this.except_modules.includes(node.module_id)) {
              this.except_modules.push(node.module_id);
            }
            this.add_modules = this.add_modules.filter(id => id !== node.module_id);
          }
        }
      }

      if (node.children && orig.children) {
        this.compareTrees(node.children, orig.children);
      }
    });
  }

  collectPermissions(data: {
    [key: string]: {
      add_permissions: string[];
      except_permissions: string[];
    };
  }) {
    const add_permissions: string[] = [];
    const except_permissions: string[] = [];

    Object.values(data).forEach(item => {
      add_permissions.push(...item.add_permissions);
      except_permissions.push(...item.except_permissions);
    });

    return { add_permissions, except_permissions };
  }

  onSubmit(): void {
    this.markFormGroupTouched(this.filterForm);
    if(this.filterForm.get('name').value) {
      this.compareTrees(this.treeData, this.dataDefault);
      const { add_permissions, except_permissions } = this.collectPermissions(this.changedPermissions);
      this.dataUpdate.name = this.filterForm.get('name').value;
      this.dataUpdate.active = this.filterForm.get('active').value;
      this.dataUpdate.code = this.filterForm.get('moduleCode').value;
      this.dataUpdate.description= this.filterForm.get('description').value;
      this.dataUpdate.add_modules = this.add_modules;
      this.dataUpdate.except_modules = this.except_modules;
      this.dataUpdate.add_permissions = add_permissions;
      this.dataUpdate.except_permissions = except_permissions;

      this.isLoading = true;
      if(this.route.snapshot.routeConfig.path.includes('create')) {
        this.moduleService.createPermissions(this.dataUpdate)
        .pipe(finalize(() => this.isLoading = false))
        .subscribe({
          next: () => {
          this.message.success('Thêm mới thành công.');
          this.onRedirectRoles();
          },
          error: (err) => {
            const { message } = ErrorHandlerCustom(err);
            this.toast.error(message);
          }
        });
      } else {
        this.moduleService.updatedPermissions(this.roleId, this.dataUpdate)
        .pipe(finalize(() => this.isLoading = false))
        .subscribe({
          next: () => {
          this.message.success('Cập nhật thành công.');
          this.onRedirectRoles();
          },
          error: (err) => {
            const { message } = ErrorHandlerCustom(err);
            this.toast.error(message);
          }
        });
      }
      
      }
  }
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      if (control) {
        control.markAsTouched();
        if (control instanceof FormGroup) {
          this.markFormGroupTouched(control);
        }
      }
    });
  }
  ngOnInit(): void {
    this.filterForm = this.fb.group({
      name: [{ value: '', disabled: this.checkboxesDisabled }, Validators.required],
      description: [{ value: '', disabled: this.checkboxesDisabled }],
      search: [''],
      moduleCode: [{ value: '', disabled: this.isPage === 'edit' ? true : this.checkboxesDisabled }, Validators.required],
      isCheck: [],
      active: true
    });
    this.getDetailRole();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  loadModules(page = 1) {
    this.referenceService.getModules({ page, limit: 200 })
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (res) => {
          if (res) {
            const { Modules = [], meta = {} } = res;
            this.moduleOptions = Modules;
          }
        },
        error: (error) => {
          this.modal.error({
            nzTitle: 'Lỗi không xác định',
            nzContent: error.msg || error.message || 'Lỗi không xác định',
          });
        }
      });
  }

  private buildRequest(formValue?: any): any {
    const value = formValue || this.filterForm.getRawValue();
    const { search, isCheck } = value;
    return {
      search: search || '',
      isCheck: this.filterForm.get('isCheck').value
    }
  }

  private getPermissions(data, roleId: string): void {
    this.dataPermission = [];
    this.isLoading = true;
    const body = {
      module_id: data.module_id,
      sub_module_id: data.sub_module_id,
      role_id: roleId
    };
    this.moduleService.getPermissions(body).pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: (res: any) => {
          if(res && res.data) {
              const dataApi = res.data.Permissions;

              // Build map gốc bất biến (chỉ lấy từ API)
              this.originalCheckMap = {};
              dataApi.forEach(item => {
                this.originalCheckMap[item.id] = item.is_check;
              });

              // Copy ra để làm UI
              let dataUi = JSON.parse(JSON.stringify(dataApi));

              // Nếu module này đã có thay đổi trước đó → merge lại cho UI
              if (this.changedPermissions[this.module_id_default]) {
                const changes = this.changedPermissions[this.module_id_default];
                dataUi.forEach(p => {
                  if (changes.add_permissions.includes(p.id)) {
                    p.is_check = true;
                  }
                  if (changes.except_permissions.includes(p.id)) {
                    p.is_check = false;
                  }
                });
              }

              // Gán vào UI
              this.dataPermission = dataUi;

              // Cập nhật trạng thái check all
              this.updateCheckAll();
          }
        },
        error: (err) => {
          const { message } = ErrorHandlerCustom(err);
          this.toast.error(message);
        }
      });
  }

  getDetailRole() {
    this.moduleService.getRoleById(this.roleId, this.buildRequest())
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (res) => {
          if (res) {
            this.treeData = JSON.parse(JSON.stringify(res.data));
            this.dataDefault = JSON.parse(JSON.stringify(res.data));
            if(this.isOpen){
              this.expandAndCheckAll(this.treeData);
            }
          }
        },
        error: (error) => {
          this.modal.error({
            nzTitle: 'Lỗi không xác định',
            nzContent: error.msg || error.message || 'Lỗi không xác định',
          });
        }
      });
  }

  getDetailRoleFindOne() {
    this.moduleService.getRoleFindOne(this.roleId).pipe(
      takeUntil(this.destroyed$),
      finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (res) => {
          if (res && res.data.role) {
            const detal = {} = res.data.role;
            this.filterForm.patchValue({
              moduleCode: detal.code,
              description: detal.description,
              name: detal.name,
              active: detal.active
            });
          }
        },
        error: (error) => {
          this.modal.error({
            nzTitle: 'Lỗi không xác định',
            nzContent: error.msg || error.message || 'Lỗi không xác định',
          });
        }
      });
  }

  // search
  filterChange() {
    this.isOpen = true;
    const body = this.buildRequest();
    this.searchText = body.search;
    this.statusSelect = body.isCheck;
    // Kiểm tra nếu cả searchText và statusSelect đều rỗng
    if (!this.searchText && this.statusSelect === null) {

      this.isSubmit = false;  // Không cần submit nữa
    } else {
      this.isSubmit = true;  // Nếu còn giá trị, set isSubmit = true
    }
  }

   // Remove individual filters - using setState pattern like industry component
  removeSearchFilter(): void {
    this.filterForm.patchValue({ search: '' });
    this.onFilter();
  }

  removeSingleStatus(): void {
    this.filterForm.patchValue({
      isCheck: null
    });
    this.onFilter(); // gọi lại filter sau khi xóa
  }

  // Reset form controls
  resetAllFilters(): void {
  this.filterForm.patchValue({
      search: '',
      isCheck: null
    });
    this.onFilter();
  }

  onFilter(): void {
    this.getDetailRole();
    this.filterChange()
  }
 

  toggleTree(node: any) {
    node.expanded = !node.expanded;
  }

  expandAndCheckAll(nodes: any[]) {
    if (!nodes || !nodes.length) return;
    nodes.forEach(node => {
      node.expanded = true;   // mở node
      // node.isCheck = true;    // check node
      if (node.children && node.children.length) {
        this.expandAndCheckAll(node.children); // đệ quy cho con
      }
    });
  }
  
  onUnCheckPropdowtree(node: any, parent?: any) {
    if (node.isCheck) {
      // Nếu check → check hết con cháu
      node.isCheck = true;
      this.checkAllChildren(node, true);
    } else {
      // Nếu bỏ check → collapse + bỏ check hết con cháu
      this.collapseNode(node);
      this.checkAllChildren(node, false);
    }

    // Cập nhật trạng thái cha (nếu có)
    if (parent) {
      this.updateParentState(parent);
    }
  }

  checkAllChildren(node: any, isCheck: boolean) {
    if (node.children && node.children.length) {
      node.children.forEach((child: any) => {
        child.isCheck = isCheck;
        this.checkAllChildren(child, isCheck);
      });
    }
  }

  collapseNode(node: any) {
    node.expanded = false;
    if (node.children && node.children.length) {
      node.children.forEach((child: any) => this.collapseNode(child));
    }
  }

  updateParentState(parent: any) {
    if (parent.children && parent.children.length) {
      // Nếu tất cả con unchecked → cha unchecked
      parent.isCheck = parent.children.some((c: any) => c.isCheck);
    }
  }

  // event for menu demo
  isMenuOpen = false;
  allChecked = false;

  openMenu(row: any) {
    this.module_id_default = row.module_id
    this.getPermissions(row, this.roleId);
    this.allChecked = false;
    this.permissionTitle = row.name;
    this.isMenuOpen = true
  }

  closeMenu() {
    this.isMenuOpen = false;
  }

  // Lưu trạng thái gốc để so sánh (id → is_check)
  originalCheckMap: { [id: string]: boolean } = {};
  dataPermission = [];
  changedPermissions: {
    [moduleId: string]: {
      add_permissions: string[],
      except_permissions: string[]
    }
  } = {};

  // Khai báo mảng tạm
  add_permissions: string[] = [];
  except_permissions: string[] = [];
  add_modules: string[] = [];
  except_modules: string[] = [];
  module_id_default: string = ""

  /** Toggle tất cả */
  toggleAll() {
    this.dataPermission.forEach(item => {
      item.is_check = this.allChecked;
      this.updateChangedPermissions(item);
    });
  }

  /** Update trạng thái check all (khi tick từng item) */
  updateCheckAll() {
    this.allChecked = this.dataPermission.every(i => i.is_check);
  }

  /** Cập nhật changedPermissions cho từng item */
  updateChangedPermissions(item: any) {
    const original = this.originalCheckMap[item.id]; 
    const moduleId = item.module_id;

    if (!this.changedPermissions[moduleId]) {
      this.changedPermissions[moduleId] = {
        add_permissions: [],
        except_permissions: []
      };
    }

    const { add_permissions, except_permissions } = this.changedPermissions[moduleId];

    if (item.is_check !== original) {
      if (item.is_check) {
        // Nếu check khác với ban đầu
        if (!add_permissions.includes(item.id)) add_permissions.push(item.id);
        const idx = except_permissions.indexOf(item.id);
        if (idx > -1) except_permissions.splice(idx, 1);
      } else {
        // Nếu bỏ check khác với ban đầu
        if (!except_permissions.includes(item.id)) except_permissions.push(item.id);
        const idx = add_permissions.indexOf(item.id);
        if (idx > -1) add_permissions.splice(idx, 1);
      }
    } else {
      // Nếu giống ban đầu => xoá khỏi cả 2
      this.changedPermissions[moduleId].add_permissions = add_permissions.filter(id => id !== item.id);
      this.changedPermissions[moduleId].except_permissions = except_permissions.filter(id => id !== item.id);
    }

    // Nếu moduleId rỗng thì remove
    if (this.changedPermissions[moduleId].add_permissions.length === 0 && this.changedPermissions[moduleId].except_permissions.length === 0) {
      delete this.changedPermissions[moduleId];
    }
  }

  /** Khi click 1 item */
  onPermissionChange(item: any) {
    this.updateChangedPermissions(item);
    this.updateCheckAll();
  }

  onRedirectEdit() {
    this.router.navigateByUrl(`hrm/roles/edit/${this.roleId}`);
  }
  onRedirectRoles() {
    this.router.navigateByUrl('hrm/roles');
  }
  onRedirect() {
    this.router.navigateByUrl(`hrm/roles/edit/${this.roleId}`);
  }
}
