export const TITLE = {
  AUTH: {
    WEB_LOGIN: 'User Login',
    REGISTER: 'Signup User',
    WEB_2FA: 'My Group User 2FA Login',
    VERIFY_OTP: 'Verify OTP',
    GENERATE_TOKEN: 'Generate password reset link',
    VERIFY_TOKEN: 'Verify user token',
    CHANGE_PWD: 'Change password',
    FORGOT_REQUEST: 'Forgot Password request',
    ACCOUNT_DELETE: 'Account Delete',
  },

  COMMON: {
    CREATE: (entity: string) => `Create ${entity}`,
    UPDATE: (entity: string) => `Update ${entity}`,
    STATUS_UPDATE: (entity: string) => `Update ${entity} Status`,
    DELETE: (entity: string) => `Delete ${entity}`,
    FETCH_ONE: (entity: string) => `${entity} Details`,
    FETCH_ALL: (entity: string) => `${entity} List`,
    FETCH_PAGINATE: (entity: string) => `Paginated ${entity} List`,
    REQUEST_SUBMIT: (entity: string) => `Submit ${entity} Request`,
    REQUEST_APPROVE: (entity: string) => `Approve ${entity} Request`,
    REQUEST_REJECT: (entity: string) => `Reject ${entity} Request`,
    REQUEST_LIST: (entity: string) => `List ${entity} Requests`,
  },
};
