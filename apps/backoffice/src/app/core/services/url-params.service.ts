import { Location } from '@angular/common';
import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { classToPlain, plainToClass } from 'class-transformer';


export interface ISearchCriteria {
  autoSearch?: boolean;
}

export interface IParamsStore<T> {
  get(defaultState: T): T;

  set(params: T, defaultState: T): void;
}

export interface SearchPropertyConfig {
  paramName?: string;
  type: DATA_TYPES;
  transform?: (value: string) => any;
}

export enum DATA_TYPES {
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  STRING_ARRAY = 'string-array',
  NUMBER_ARRAY = 'number-array',
}

export function StateProperty(meta: SearchPropertyConfig) {
  return function(target: Object, propertyName: string): void {
    const metadataValue = { paramName: propertyName, ...meta };
    Reflect.defineMetadata(propertyName, metadataValue, target);
  };
}

const transformMap = {
  [DATA_TYPES.STRING_ARRAY]: {
    convertStateToParam: data => data ? data.join(',') : '',
    convertParamToState: data => (data ? data.split(',').map(i => i.toString()) : []),
  },
  [DATA_TYPES.NUMBER_ARRAY]: {
    convertStateToParam: data => data ? data.join(',') : '',
    convertParamToState: data => (data ? data.split(',').map(i => Number(i)) : []),
  },
  [DATA_TYPES.NUMBER]: {
    convertStateToParam: data => +data,
    convertParamToState: data => +data,
  },
  [DATA_TYPES.BOOLEAN]: {
    convertStateToParam: data => !!data,
    convertParamToState: data => !!data,
  },
  default: {
    convertStateToParam: data => data.toString(),
    convertParamToState: data => data.toString(),
  },
};

@Injectable({
  providedIn: 'root',
})
export class UrlParamsService<T> implements IParamsStore<T> {
  constructor(private location: Location, private router: Router) {
  }

  get(defaultState: T): T {
    const params: T = this.getParamsFromQueryString();
    const plainDefaultState = classToPlain(defaultState);
    return Reflect.getMetadataKeys(defaultState).reduce((acc, prop) => {
      const config: SearchPropertyConfig = Reflect.getMetadata(
        prop,
        defaultState,
      );
      const param = params[config.paramName];
      const transform = this.getTransformByConfig(config);
      return {
        ...acc,
        [prop]: param == null
          ? plainDefaultState[prop]
          : transform.convertParamToState(param),
      };
    }, {});
  }

  set(params: T, defaultState: T): void {
    const queryParamsString = Object.entries(params)
      .filter(([_, val]) => (Array.isArray(val) ? val.length > 0 : !!val))
      .map(([key, val]) => {
        const config: SearchPropertyConfig = Reflect.getMetadata(key, defaultState);
        const transform = this.getTransformByConfig(config);
        return `${config.paramName}=${transform.convertStateToParam(val)}`;
      })
      .join('&');
    const currentPath = this.router.url.split('?')[0];

    this.location.replaceState(currentPath, queryParamsString);
  }

  getTransformByConfig(config: SearchPropertyConfig) {
    return transformMap[config.type] || transformMap.default;
  }

  getParamsFromQueryString(): T {
    const url = window.location.href;
    if (!url.includes('?')) return {} as T;

    const httpParams = new HttpParams({ fromString: url.split('?')[1] });
    return httpParams.keys().reduce(
      (acc, key) => ({
        ...acc,
        [key]: httpParams.get(key),
      }),
      {},
    ) as T;
  }
}
