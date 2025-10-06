import { Injectable } from '@angular/core';
import * as ColorHash from 'color-hash';

@Injectable({ providedIn: 'root' })
export class ColorService {

  private colorHash = new ColorHash();

  generateColor(id: any) {
    return this.colorHash.hex(id);
  }

}
