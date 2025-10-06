export enum SubscriptionType {
  TRIAL = 'trial',
  PRO_1_YEAR = 'pro_1y',
  PRO_2_YEAR = 'pro_2y',
  PRO_3_YEAR = 'pro_3y',
  PRO_UNLIMITED = 'pro_unlimited',
  STANDARD_1_YEAR = 'standard_1y',
  STANDARD_2_YEAR = 'standard_2y',
  STANDARD_3_YEAR = 'standard_3y',
  STANDARD_UNLIMITED = 'standard_unlimited'
}

export const SubscriptionTypeName: Record<SubscriptionType, string> = {
  [SubscriptionType.TRIAL]: 'Trial',

  [SubscriptionType.PRO_1_YEAR]: 'Pro (1 year)',
  [SubscriptionType.PRO_2_YEAR]: 'Pro (2 years)',
  [SubscriptionType.PRO_3_YEAR]: 'Pro (3 years)',
  [SubscriptionType.PRO_UNLIMITED]: 'Pro (Unlimited)',

  [SubscriptionType.STANDARD_1_YEAR]: 'Standard (1 year)',
  [SubscriptionType.STANDARD_2_YEAR]: 'Standard (2 years)',
  [SubscriptionType.STANDARD_3_YEAR]: 'Standard (3 years)',
  [SubscriptionType.STANDARD_UNLIMITED]: 'Standard (Unlimited)',
};

export class SubscriptionTypeOptions {
    static list(): { key: SubscriptionType; label: string }[] {
        return Object.entries(SubscriptionTypeName).map(([key, label]) => ({
            key: key as SubscriptionType,
            label,
        }));
    }

    static getLabel(key: string): string {
        return (SubscriptionTypeName as Record<string, string>)[key] || key;
    }
}