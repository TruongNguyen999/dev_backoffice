import { Injectable } from '@angular/core';
import { environment } from 'apps/backoffice/src/environments/environment';

@Injectable({
    providedIn: 'root'
})
export class UtilsService {
    getFullImageUrl(uploadedUrl: string): string {
        if (!uploadedUrl) return '';
        return uploadedUrl.startsWith('http')
            ? uploadedUrl
            : `${environment.imageUrl}${uploadedUrl}`;
    }
}
