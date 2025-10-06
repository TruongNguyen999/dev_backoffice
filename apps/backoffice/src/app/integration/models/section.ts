export interface IMenuFormValue {
  sections: ISectionFormValue[];
  name: string;
  siteIds: string[];
}

export interface ISectionFormValue {
  name: string;
  serviceHours: IServiceHourFormValue[];
  categories: ICategoryFormValue[];
  id: string;
}

export interface IServiceHourFormValue {
  days?: string[];
  timeRanges: Array<Date[]>;
}

export interface ICategoryFormValue {
  id: string;
  name: string;
  isSpecial: boolean;
  products: IProductFormValue[];
}

export interface IProductFormValue {
  id: string;
  originalPrice: number;
  price: number;
  available?: boolean;
  image?: string;
  name: string;
  optionGroups: IOptionGroupFormValue[];
  suggestedProductIds: string[];
}

export interface IOptionGroupFormValue {
  id: string;
  name: string;
  modifiers: IModifierFormValue[];
}

export interface IModifierFormValue {
  id: string;
  price: number;
  available?: boolean;
  name: string;
  image: string;
}
