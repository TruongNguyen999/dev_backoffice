// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
    
  serverUrl: 'https://ecopos-api-gateway-dev.finviet.com.vn',
  imageUrl: 'https://ecopos-api-gateway-dev.finviet.com.vn',
  apiUrl: 'https://ecopos-api-gateway-dev.finviet.com.vn',
  hostUrl: 'https://ecopos-api-gateway-dev.finviet.com.vn',

  apiKey: '',
   templateUrl: `https://ecopos-cdn-dev.finviet.com.vn/dev/hoa-don-ban-hang.html`,
  apiExportUrl:`https://ecopos-export-dev.finviet.com.vn`
};

// export const environment = {
//   production: false,
//   serverUrl: '__API_BASE_URL__',
//   imageUrl: '__API_BASE_URL__',
//   apiUrl: '__API_BASE_URL__',
//   hostUrl: '__API_BASE_URL__',
//   apiKey: '',
//   templateUrl: '__TEMPLATE_URL__',
//   apiExportUrl: '__API_EXPORT_URL__',
// };

export const firebaseConfig = {
  apiKey: 'dummy',
  authDomain: 'dummy',
  databaseURL: 'dummy',
  projectId: 'dummy',
  storageBucket: 'dummy',
  messagingSenderId: 'dummy',
  appId: 'dummy',
};

export const GMAP_API_KEY = 'dummy';

export const GG_CLIENT_ID = 'dummy';

export const zaloConfig = {
  appId: 'dummy',
  secretKey: 'dummy',
};

export const appGroupName = 'bepos';

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
