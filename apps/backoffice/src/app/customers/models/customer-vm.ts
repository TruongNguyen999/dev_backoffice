import { ICustomerRequest } from '@bo/core/models/crm';
import { CustomerPhotoVM } from '@bo/customers/models/customer-photo-vm';
import { get, sum, values } from 'lodash-es';

export class CustomerVM {
  original: any;

  id: string;
  code: string;

  name: string;
  email: string;
  phone: string | number;

  dob: Date | null;

  address: string;

  photoUrl: string;

  groupId: string;
  groupName: string;

  withPoints: boolean;
  points: number;

  spentAmount = 0;
  lastPurchased: Date | null;

  modifiedAt: Date;
  createdAt: Date | null;

  photos: CustomerPhotoVM[] = [];

  private constructor() {
  }

  static fromFirebaseModel(model: ICustomerRequest) {
    const vm = new CustomerVM();

    vm.original = model;

    vm.id = model.id;
    vm.code = model.customer_code;
    vm.name = [model.first_name, model.mid_name, model.last_name].filter(i => i).join(' ');
    vm.email = model.email || '';
    vm.phone = model.mobile_phone;
    vm.dob = model.dob ? new Date(model.dob) : null;
    vm.address = model.street_address;
    vm.photoUrl = model.photo_url || '/assets/img/portrait_placeholder.png';

    vm.groupId = model.group_id;

    vm.withPoints = !!model.loyalty_enabled;
    vm.points = sum(values(model.sale_loyalty_points));
    vm.spentAmount = (model.total_paid_amount || 0) + (model.total_receivable_amount || 0);
    vm.lastPurchased = model.last_purchased_at
      ? new Date(model.last_purchased_at)
      : null;

    vm.modifiedAt = new Date(model.modified_at);
    vm.createdAt = model.created_at ? new Date(model.created_at) : null;

    vm.photos = !model.photos
      ? []
      : Object.entries(model.photos)
        .filter(
          ([, firebaseModel]) =>
            firebaseModel.active !== 0 && firebaseModel.deleted !== 1,
        )
        .map(([id, firebaseModel]) =>
          CustomerPhotoVM.fromFirebaseModel(firebaseModel, id),
        )
        .sort((a, b) => b.modifiedAt.getTime() - a.modifiedAt.getTime());

    return vm;
  }
}

export function calculateCustomerPoints(customer: any): number {
  return Object.values(get(customer, 'sale_loyalty_points', {})).reduce(
    (acc: number, point: number) => acc + point,
    0,
  ) as number;
}
