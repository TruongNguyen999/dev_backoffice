import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthServiceApi } from '@bo/auth/services/auth.api.service';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class FileService {
  private prefixPath = `${environment.apiUrl}`;

  constructor(private http: HttpClient, private authServiceApi: AuthServiceApi) {}

  upload<T>(file: File) {
    const formData = new FormData();
    formData.append('files', file);

    return this.http.post<IApiResponse>(
      `${this.prefixPath}/FileUpload/upload`,
      formData,
    );
  }
}
