export enum RegisterSource {
    POS_APP = 'pos_app',
    ADMIN = 'admin',
}


export const RegisterSourceName: Record<RegisterSource, string> = {
    [RegisterSource.POS_APP]: 'ECO POS',
    [RegisterSource.ADMIN]: 'Admin',
};


export class RegisterSourceOptions {
    static list(): { key: RegisterSource; label: string }[] {
        return Object.entries(RegisterSourceName).map(([key, label]) => ({
            key: key as RegisterSource,
            label,
        }));
    }

    static getLabel(key: string): string {
        return (RegisterSourceName as Record<string, string>)[key] || key;
    }

}