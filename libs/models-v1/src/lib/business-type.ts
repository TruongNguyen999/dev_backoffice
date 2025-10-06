export enum BusinessType {
  INDIVIDUAL = 'individual',
  HOUSEHOLD = 'household',
  COMPANY = 'company',
  CORPORATION = 'corporation',
  OTHER = 'other',
}

export const BusinessTypeName: Record<BusinessType, string> = {
  [BusinessType.INDIVIDUAL]: 'Cá nhân tự kinh doanh',
  [BusinessType.HOUSEHOLD]: 'Hộ kinh doanh',
  [BusinessType.COMPANY]: 'Doanh nghiệp',
  [BusinessType.CORPORATION]: 'Tập đoàn',
  [BusinessType.OTHER]: 'Khác',
};

export class BusinessTypeOptions {
  static list(): { key: BusinessType; label: string }[] {
    return Object.entries(BusinessTypeName).map(([key, label]) => ({
      key: key as BusinessType,
      label,
    }));
  }

  static getLabel(key: string): string {
    return (BusinessTypeName as Record<string, string>)[key] || key;
  }
}