import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class HeaderService {

  title = '';

  constructor() { }

  /**
   * Sets the page title
   * @param title The title to set
   */
  setTitle(title: string): void {
    this.title = title;
  }
}
