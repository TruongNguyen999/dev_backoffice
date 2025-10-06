import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/firestore';
import { ITableColumn } from '@bo/shared/models/table';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private readonly namespace = 'employees';
  private readonly column_settings_ns = 'column_settings';

  constructor(private fs: AngularFirestore) {}

  getColumnSettingsForReport(employeeId: string, reportId: string) {
    return this.fs
      .doc<{ columns: ITableColumn[] }>(
        `${this.namespace}/${employeeId}/${this.column_settings_ns}/${reportId}`
      )
      .valueChanges();
  }

  getColumnSettingsForReportOneTime(employeeId: string, reportId: string) {
    return this.collection()
      .doc(employeeId)
      .collection(this.column_settings_ns)
      .doc<{ columns: ITableColumn[] }>(reportId)
      .get()
      .pipe(map(value => value.data() || { columns: [] }));
  }

  updateColumnSettingsForReport(
    employeeId: string,
    reportId: string,
    columns: Pick<ITableColumn, 'title' | 'key'>[]
  ) {
    return this.fs
      .doc<{ columns: Pick<ITableColumn, 'title' | 'key'>[] }>(
        `${this.namespace}/${employeeId}/${this.column_settings_ns}/${reportId}`
      )
      .set({ columns }, { merge: true });
  }

  private collection() {
    return this.fs.collection(this.namespace)
  }

}
