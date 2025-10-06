// import { Directive } from '@angular/core';
// import { ReferenceService } from '@bo/core/services/data';
// import { BehaviorSubject, Observable } from 'rxjs';
// import { map, startWith, switchMap } from 'rxjs/operators';
// import { ISelectDirective, SelectDirective } from './base-select';

// @Directive({
//   selector: '[beCustomerSelect]',
//   providers: [
//     {
//       provide: SelectDirective,
//       useExisting: CustomerSelectDirective,
//     },
//   ],
// })

// export class CustomerSelectDirective implements ISelectDirective {
//   private reloadTrigger$ = new BehaviorSubject<void>(undefined);

//   constructor(private referenceService: ReferenceService) { }

//   options$: Observable<
//     { key: string; label: string }[]
//   > = this.reloadTrigger$.pipe(
//     switchMap(() => this.referenceService.getCustomers(null)),
//     map(res => {
//       const rows = res.data.Customers || [];
//       return rows.map(i => ({ key: i.id, label: i.name }));
//     }),
//     startWith([]),
//   );

//   reload(): void {
//     this.reloadTrigger$.next();
//   }
// }
