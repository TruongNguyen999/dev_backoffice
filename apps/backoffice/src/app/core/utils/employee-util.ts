export function getEmployeeFullName(employee: any): string {
    const normalize = (value: string | null | undefined): string | null => {
      const trimmed = (value !== null && value !== undefined ? value : '').trim();
      return trimmed.length > 0 ? trimmed : null;
    };

    const nameParts: string[] = [
      normalize(employee.last_name),
      normalize(employee.mid_name),
      normalize(employee.first_name)
    ].filter((part): part is string => part !== null);

    return nameParts.join(' ');
  }