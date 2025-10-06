export function $String() {
  return function(target: Object, propertyName: string): void {
    Reflect.defineMetadata(propertyName, 'string', target);
  };
}

export function $Number() {
  return function(target: Object, propertyName: string): void {
    Reflect.defineMetadata(propertyName, 'number', target);
  };
}

export function $Boolean() {
  return function(target: Object, propertyName: string): void {
    Reflect.defineMetadata(propertyName, 'bool', target);
  };
}

export function $Array(type: string) {
  return function(target: Object, propertyName: string): void {
    Reflect.defineMetadata(propertyName, `${typeof type}-array`, target);
  };
}
