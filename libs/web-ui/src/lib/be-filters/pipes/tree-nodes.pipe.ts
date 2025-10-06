import { Pipe, PipeTransform } from '@angular/core';
import { NzTreeNodeOptions } from 'ng-zorro-antd';

@Pipe({
  name: 'treeNodes',
})
export class TreeNodesPipe implements PipeTransform {
  transform(
    data: any[],
    key: string,
    displayName: string,
    children: string,
    excludedValues: string[],
  ): any {
    return data
      .filter(item => this.filterExcludedItems(item[key], excludedValues))
      .map(item =>
        this.mapHierarchyItemToNode(item, key, displayName, children, excludedValues),
      )
      .filter(i => i.isLeaf || (!i.isLeaf && i.children.length > 0));
  }

  mapHierarchyItemToNode = (
    item: any[],
    key: string,
    displayName: string,
    children: string,
    excludedValues: string[],
  ): NzTreeNodeOptions => {
    const isParent = Array.isArray(item[children]);
    return {
      title: item[displayName],
      key: item[key],
      selectable: !isParent,
      isLeaf: !isParent,
      ...(isParent && {
        children: item[children]
          .filter(i => this.filterExcludedItems(i[key], excludedValues))
          .map(i =>
            this.mapHierarchyItemToNode(i, key, displayName, children, excludedValues),
          )
          .filter(i => i.isLeaf || (!i.isLeaf && i.children.length > 0)),
      }),
    };
  };

  filterExcludedItems(item: string, excludedValues: string[]) {
    if (!excludedValues || excludedValues.length === 0) return true;

    return !excludedValues.some(excludeValue => excludeValue === item);
  }
}
