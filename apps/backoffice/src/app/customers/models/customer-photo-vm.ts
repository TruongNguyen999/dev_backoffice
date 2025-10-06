

export class CustomerPhotoVM {

  original: any;

  id: string;

  photoId: string;

  fullSize: string;
  thumbnail: string;

  name: string;

  modifiedAt: Date;
  createdAt: Date;

  private constructor() {}

  static fromFirebaseModel(model, id: string) {
    const vm = new CustomerPhotoVM();

    vm.original = model;

    vm.id = id;
    vm.photoId = model.photo_id;
    vm.fullSize = model.fullsize_url;
    vm.thumbnail = model.thumbnail_url;
    vm.name = model.name;
    vm.modifiedAt = new Date(model.modified_at);
    vm.createdAt = new Date(model.created_at);

    return vm;
  }

}
