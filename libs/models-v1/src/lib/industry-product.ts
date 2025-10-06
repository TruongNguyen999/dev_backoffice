export enum IndustryProductStatus {
    INSPECTING = 'inspecting',
    INSPECTED = 'inspected',
}

export enum IndustryProductAction {
    CREATE = 'create',
    UPDATE = 'update', 
    DELETE = 'delete',
    CONFIRM_INSPECT = 'confirm-inspect',
    CANCEL_INSPECT = 'cancel-inspect',
}

export const IndustryProductStatusName: Record<string, string> = {
    [IndustryProductStatus.INSPECTING]: 'Chờ hậu kiểm',
    [IndustryProductStatus.INSPECTED]: 'Đã hậu kiểm',
};

export class IndustryProductStatusOptions {
    static list(): { key: string; label: string }[] {
        return [
            { key: IndustryProductStatus.INSPECTED, label: IndustryProductStatusName[IndustryProductStatus.INSPECTED] },
            { key: IndustryProductStatus.INSPECTING, label: IndustryProductStatusName[IndustryProductStatus.INSPECTING] },
        ];
    }
    static getLabelKey(key: string): string {
        const found = IndustryProductStatusOptions.list().find(function (item) {
            return item.key === key;
        });
        return found ? found.label : key;
    }
}