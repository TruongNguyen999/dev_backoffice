import { firestore } from 'firebase/app';
import { curry } from 'lodash-es';
import { getAppName, getAppVersion, getBrowserVersion, getUserAgent } from './app';
import FieldValue = firestore.FieldValue;

interface AuditFieldOptions {
  employeeId?: string;
  userId?: string;
  siteId?: string;
  forUpdate?: boolean;
}

type Ids = Pick<AuditFieldOptions, 'employeeId' | 'userId' | 'siteId'>;

type CurrentInformation = ReturnType<typeof _currentInformation>;

// This method will modify the doc object
export function addAuditFields<T>(doc: T, {
  employeeId = null,
  userId = null,
  siteId = null,
  forUpdate = false,
}: AuditFieldOptions = {}): T {
  const currentInfo = _currentInformation();

  doc = _addModifiedFields(currentInfo, employeeId, userId, siteId, doc);

  if (forUpdate || doc['$$update']) {
    return doc;
  }

  doc = _addCreatedFields(currentInfo, employeeId, userId, siteId, doc);

  return doc;
}

export function addCreatedFields<T>(doc: T, meta: Ids): T {
  return _addCreatedFields(_currentInformation(), meta.employeeId, meta.siteId, meta.userId, doc);
}

export function addModifiedFields<T>(doc: T, meta: Ids): T {
  return _addModifiedFields(_currentInformation(), meta.employeeId, meta.siteId, meta.userId, doc);
}

export const createAddAuditFieldsFn = curry(_addAuditFields);

function _addAuditFields<T>(employeeId: string, userId: string, siteId: string, forUpdate: boolean, doc: T) {
  return addAuditFields<T>(doc, { employeeId, userId, siteId, forUpdate });
}

function _currentInformation() {
  return {
    appName: getAppName(),
    appVersion: getAppVersion(),
    browserVersion: getBrowserVersion(),
    userAgent: getUserAgent(),
    timeStamp: FieldValue.serverTimestamp(),
    today: Date.now(),
  };
}

function _modifies(employeeId: string, userId: string, siteId: string, currentInfo: CurrentInformation) {
  const { appName, appVersion, browserVersion, userAgent, timeStamp, today } = currentInfo;
  return {
    modified_at: today,
    modified_at_server: timeStamp,
    modified_app_name: appName,
    modified_app_version: appVersion,
    modified_device_model: browserVersion,
    modified_device_name: userAgent,
    ...employeeId ? { modified_by_employee_id: employeeId } : {},
    ...userId ? { modified_by: userId } : {},
    ...siteId ? { modified_at_site_id: siteId } : {},
  };
}

function _creates(employeeId: string, userId: string, siteId: string, currentInfo: CurrentInformation) {
  const { appName, appVersion, browserVersion, userAgent, timeStamp, today } = currentInfo;
  return {
    created_at: today,
    created_at_server: timeStamp,
    created_app_name: appName,
    created_app_version: appVersion,
    created_device_model: browserVersion,
    created_device_name: userAgent,
    ...employeeId ? { created_by_employee_id: employeeId } : {},
    ...userId ? { created_by: userId } : {},
    ...siteId ? { created_at_site_id: siteId } : {},
  };
}

function _addCreatedFields<T>(
  currentInfo: CurrentInformation, employeeId: string, userId: string, siteId: string, doc: T
): T {
  return Object.assign(doc, _creates(employeeId, userId, siteId, currentInfo));
}

function _addModifiedFields<T>(
  currentInfo: CurrentInformation, employeeId: string, userId: string, siteId: string, doc: T
): T {
  return Object.assign(doc, _modifies(employeeId, userId, siteId, currentInfo));
}
