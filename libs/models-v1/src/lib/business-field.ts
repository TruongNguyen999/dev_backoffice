export enum BusinessField {
    RETAIL = 'retail',
    FOOD_AND_BEVERAGE = 'f&b',
    PHARMACY = 'pharmacy',
    SPA = 'spa',
}


export const BusinessFieldName: Record<BusinessField, string> = {
    [BusinessField.RETAIL]: 'Bán lẻ',
    [BusinessField.PHARMACY]: 'Hiệu thuốc',
    [BusinessField.FOOD_AND_BEVERAGE]: 'F&B',
    [BusinessField.SPA]: 'Spa',
};


export class BusinessFieldOptions {
    static list(): { key: BusinessField; label: string }[] {
        return Object.entries(BusinessFieldName).map(([key, label]) => ({
            key: key as BusinessField,
            label,
        }));
    }

    static getLabel(key: string): string {
        return (BusinessFieldName as Record<string, string>)[key] || key;
    }

}
