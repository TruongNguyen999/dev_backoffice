export interface IGrabSaveCategoryResult {
  categoryId?: string;
  categoryName?: string;
  products?: {
    productId: string;
    productName: string;
    price: number;
    photoUrl: string;
    optionGroups?: {
      optionGroupId: string;
      optionGroupName: string;
      price: number;
      photoUrl: string;
      modifiers?: {
        id: string;
        name: string;
        price: number;
        photoUrl: string;
      }[]
    }[]
  }[];
}
