export enum IndustryProductGroupStatus {
    INSPECTING = 'inspecting',
    INSPECTED = 'inspected',
}

export enum IndustryProductGroupAction {
    CREATE = 'create',
    UPDATE = 'update', 
    DELETE = 'delete',
    CONFIRM_INSPECT = 'confirm-inspect',
    CANCEL_INSPECT = 'cancel-inspect',
}

export const IndustryProductGroupStatusName: Record<string, string> = {
    [IndustryProductGroupStatus.INSPECTING]: 'Chờ hậu kiểm',
    [IndustryProductGroupStatus.INSPECTED]: 'Đã hậu kiểm',
};

export class IndustryProductGroupStatusOptions {
    static list(): { key: string; label: string }[] {
        return [
            { key: IndustryProductGroupStatus.INSPECTED, label: IndustryProductGroupStatusName[IndustryProductGroupStatus.INSPECTED] },
            { key: IndustryProductGroupStatus.INSPECTING, label: IndustryProductGroupStatusName[IndustryProductGroupStatus.INSPECTING] },

        ];
    }
    static getLabelKey(key: string): string {
        const found = IndustryProductGroupStatusOptions.list().find(function (item) {
            return item.key === key;
        });
        return found ? found.label : key;
    }
}