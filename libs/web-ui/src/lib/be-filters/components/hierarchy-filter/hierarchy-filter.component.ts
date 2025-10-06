import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { flattenDeep } from 'lodash-es';
import { NzTreeNode, NzTreeNodeOptions } from 'ng-zorro-antd';
import { map } from 'rxjs/operators';

@Component({
  selector: 'be-hierarchy-filter-v2',
  templateUrl: './hierarchy-filter.component.html',
  styleUrls: ['./hierarchy-filter.component.scss'],
})
export class HierarchyFilterComponent implements OnInit {
  @Input() label: string;
  @Input() placeholder: string;
  @Input() control: FormControl;
  @Input() clearable = true;
  @Input() multiple = true;

  @Input() allowPatch = true;

  @Input() key = 'id';
  @Input() displayName = 'name';
  @Input() children = 'children';

  @Input() data;
  @Input() excludedValues: string[];

  @Input() set disable(isDisable: boolean) {
    if (isDisable) {
      this.control.disable();
    } else {
      this.control.enable();
    }
  }

  @ViewChild('treeSelect', { static: true }) treeSelect;

  ngOnInit() {
    if (!this.multiple) return;

    this.control.valueChanges
      .pipe(
        map(selectedKeys =>
          (selectedKeys || []).reduce((acc, selectedKey) => {
            const node: NzTreeNode = this.treeSelect.getTreeNodeByKey(
              selectedKey,
            );
            if (!node || !node.origin) {
              return acc;
            }
            const childrenKeys = this.getChildrenKeys(node.origin);
            return [...acc, ...flattenDeep(childrenKeys)];
          }, []),
        ),
      )
      .subscribe(results => {
        if (this.allowPatch) {
          this.control.patchValue(results, { emitEvent: false });
        }
      });
  }

  getChildrenKeys(item: NzTreeNodeOptions) {
    const isParent = Array.isArray(item.children);
    if (isParent) return item.children.map(i => this.getChildrenKeys(i));
    return [item.key];
  }

  get errorKeys() {
    if (!this.control.errors) return [];

    return Object.entries(this.control.errors)
      .filter(([_, isError]) => isError)
      .map(([key, _]) => key);
  }
}
