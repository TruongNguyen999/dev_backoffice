module.exports = {
  name: 'backoffice',
  preset: '../../jest.config.js',
  coverageDirectory: '../../coverage/apps/backoffice',
  snapshotSerializers: [
    'jest-preset-angular/AngularSnapshotSerializer.js',
    'jest-preset-angular/HTMLCommentSerializer.js'
  ]
};
