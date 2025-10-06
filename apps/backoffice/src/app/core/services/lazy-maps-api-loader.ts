import {
  GoogleMapsScriptProtocol,
  LAZY_MAPS_API_CONFIG,
  LazyMapsAPILoaderConfigLiteral,
  MapsAPILoader
} from '@agm/core';

import { Inject, Injectable, LOCALE_ID, Optional } from '@angular/core';
import { UserInfo } from '@bepos/models-v1';
import { StorageKey, StorageService } from '@bo/core/services/storage.service';
import { getLanguage } from '@bo/core/utils/geo.util';
import { DocumentRef, WindowRef } from './browser-globals';

let initializing = false;
let initialized = false;

// Defer promise, passing promise to multiple level/functions
const promise = {
  resolve: undefined,
  reject: undefined
};

const initPromise = new Promise<void>((resolve, reject) => {
  promise.resolve = resolve;
  promise.reject = reject;
});

@Injectable()
export class BeLazyMapsAPILoader extends MapsAPILoader {
  protected _scriptLoadingPromise: Promise<void>;
  protected _config: LazyMapsAPILoaderConfigLiteral;
  protected _windowRef: WindowRef;
  protected _documentRef: DocumentRef;
  protected readonly _SCRIPT_ID: string = 'agmGoogleMapsApiScript';
  protected readonly callbackName: string = `agmLazyMapsAPILoader`;

  constructor(
    private storage: StorageService,
    @Optional() @Inject(LAZY_MAPS_API_CONFIG) config: any = null,
    w: WindowRef,
    d: DocumentRef,
    @Inject(LOCALE_ID) protected localeId: string
  ) {
    super();
    this._config = config || {};
    this._windowRef = w;
    this._documentRef = d;
  }

  async load(): Promise<void> {
    const window = this._windowRef.getNativeWindow() as any;
    if (window.google && window.google.maps) {
      // Google maps already loaded on the page.
      return Promise.resolve();
    }

    if (this._scriptLoadingPromise || initialized) {
      return this._scriptLoadingPromise;
    }

    // this can happen in HMR situations or Stackblitz.io editors.
    const scriptOnPage = this._documentRef.getNativeDocument().getElementById(this._SCRIPT_ID);
    if (scriptOnPage) {
      this._assignScriptLoadingPromise(scriptOnPage);
      return this._scriptLoadingPromise;
    }

    if (initializing) {
      return initPromise.then(() => {
        initializing = false;
      });
    }
    initializing = true;
    const script = this._documentRef.getNativeDocument().createElement('script');
    script.type = 'text/javascript';
    script.async = true;
    script.defer = true;
    script.id = this._SCRIPT_ID;
    script.src = await this._getScriptSrc(this.callbackName);
    this._assignScriptLoadingPromise(script);
    this._documentRef.getNativeDocument().body.appendChild(script);
    initialized = true;
    return this._scriptLoadingPromise;
  }

  private _assignScriptLoadingPromise(scriptElem: HTMLElement) {
    this._scriptLoadingPromise = new Promise<void>((resolve: Function, reject: Function) => {
      (this._windowRef.getNativeWindow() as any)[this.callbackName] = () => {
        resolve();
        promise.resolve();
      };

      scriptElem.onerror = (error: Event) => {
        reject(error);
        promise.reject(error);
      };
    });
  }

  protected async _getScriptSrc(callbackName: string): Promise<string> {
    const protocolType: GoogleMapsScriptProtocol =
      (this._config && this._config.protocol) || GoogleMapsScriptProtocol.HTTPS;
    let protocol: string;

    switch (protocolType) {
      case GoogleMapsScriptProtocol.AUTO:
        protocol = '';
        break;
      case GoogleMapsScriptProtocol.HTTP:
        protocol = 'http:';
        break;
      case GoogleMapsScriptProtocol.HTTPS:
        protocol = 'https:';
        break;
    }
    const currentUser = await this.storage.get<UserInfo>(StorageKey.CurrentUser).toPromise();
    let lang = "vi";
    if(currentUser){
     lang =  currentUser.country_code || "vi";
    }
    const languageId = getLanguage(lang);

    const hostAndPath: string =
      this._config.hostAndPath || 'maps.googleapis.com/maps/api/js';
    const queryParams: { [key: string]: string | Array<string> } = {
      v: this._config.apiVersion || 'quarterly',
      callback: callbackName,
      key: this._config.apiKey,
      client: this._config.clientId,
      channel: this._config.channel,
      libraries: this._config.libraries,
      region: this._config.region,
      language:
        this._config.language || languageId ||
        (this.localeId !== 'en-US' ? this.localeId : null)

    };
    const params: string = Object.keys(queryParams)
      .filter((k: string) => queryParams[k] != null)
      .filter((k: string) => {
        // remove empty arrays
        return (
          !Array.isArray(queryParams[k]) ||
          (Array.isArray(queryParams[k]) && queryParams[k].length > 0)
        );
      })
      .map((k: string) => {
        // join arrays as comma seperated strings
        const i = queryParams[k];
        if (Array.isArray(i)) {
          return { key: k, value: i.join(',') };
        }
        return { key: k, value: queryParams[k] };
      })
      .map((entry: { key: string; value: string }) => {
        return `${entry.key}=${entry.value}`;
      })
      .join('&');
    return `${protocol}//${hostAndPath}?${params}`;
  }
}
