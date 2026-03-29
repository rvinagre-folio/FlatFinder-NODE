export const PERMISSIONS = {
  FLAT_CREATE: 'flat:create',
  FLAT_UPDATE_OWN: 'flat:update:own',
  FLAT_UPDATE_ALL: 'flat:update:all',
  FLAT_DELETE_OWN: 'flat:delete:own',
  FLAT_DELETE_ALL: 'flat:delete:all',

  USER_READ_OWN: 'user:read:own',
  USER_READ_ALL: 'user:read:all',
  USER_UPDATE_OWN: 'user:update:own',
  USER_UPDATE_ALL: 'user:update:all',
  USER_BAN: 'user:delete',

  MESSAGE_SEND: 'message:send',
  MESSAGE_READ_ALL: 'message:read:all',
  MESSAGE_READ_OWN: 'message:read:own',
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];