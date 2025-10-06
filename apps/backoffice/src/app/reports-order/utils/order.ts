import { get } from 'lodash-es';

export const getOptionLevel = (parentId, options) => {
  if (parentId === null) return 0;

  const option = options.find(o => o.id === parentId);
  return 1 + this.getOptionLevel(get(option, 'option_parent_id', null), options);
};
