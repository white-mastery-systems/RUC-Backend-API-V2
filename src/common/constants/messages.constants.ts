export const MSG = {
  COMMON: {
    CREATE: (entity: string) => `${entity} successfully created`,
    UPDATE: (entity: string) => `${entity} successfully updated`,
    STATUS_UPDATE: (entity: string) => `${entity} Status updated successfully`,
    DELETE: (entity: string) => `${entity} deleted successfully`,
    FETCH_ONE: (entity: string) => `${entity} retrieved successfully`,
    FETCH_ALL: (entity: string) => `${entity} list retrieved successfully`,
    FETCH_PAGINATED: (entity: string) =>
      `paginated ${entity} list retrieved successfully`,
    REQUEST_APPROVED: (entity: string) =>
      `${entity} request approved successfully`,
    REQUEST_REJECTED: (entity: string) =>
      `${entity} request rejected successfully`,
    REQUEST_LIST: (entity: string) =>
      `${entity} request list retrieved successfully`,
  },
  NOTIFICATION: {
    CREATE_REQUEST: (entity: string) => `${entity} create request sent`,
    UPDATE_REQUEST: (entity: string) => `${entity} edit request sent`,
    DELETE_REQUEST: (entity: string) => `${entity} delete request sent`,
    CREATE_APPROVAL: (entity: string, user: string) => `${entity} create request received from ${user}`,
    UPDATE_APPROVAL: (entity: string, user: string) => `${entity} edit request received from ${user}`,
    DELETE_APPROVAL: (entity: string, user: string) => `${entity} delete request received from ${user}`,
    APPROVED: (type: string, entity: string) => `Your ${entity} ${type} request has been approved`,
    REJECTED: (type: string, entity: string) => `Your ${entity} ${type} request has been rejected`,
    UPDATED: (type: string, entity: string) => `Your ${entity} ${type} request has been updated`,
    APPROVE_MSG: (type: string, entity: string) => `Your ${entity} ${type} request is approved`,
    REJECT_MSG: (type: string, entity: string) => `Your ${entity} ${type} request is rejected`,
    RESPONSE_MSG: (type: string, entity: string) => `${type} ${entity}`
  },
  AUTH: {
    LOGIN: 'Logged in successfully',
    REGISTER: 'Account created suceesfully',
    OTP_SENT: 'OTP sent successfully',
    GENERATE_TOKEN: 'Password reset link generated successfully',
    VERIFY_TOKEN: 'Token verified sucessfully',
    VERIFY_OTP: 'OTP verified sucessfully',
    CHANGE_PWD: 'Password changed successfully',
    FORGOT_REQUEST: 'Password reset request sent successfully',
    DELETE: 'Your account has been deleted successfully',
  },

  AUTH_ERROR: {
    INVALID_EMAIL: 'Invalid Email',
    INVALID_PASSWORD: 'Invalid Password',
    INVALID_OTP: 'Invalid OTP',
    OTP_EXPIRED: 'OTP Expired',
    INALID_TOKEN: 'Invalid token',
    INVALID: 'Invalid',
  },

  ERROR: {
    CONFLICT: (entity: string) => `${entity} already exists`,
    NOT_FOUND: (entity: string) => `${entity} not found`,
    INVALID: (entity: string) => `${entity} invalid`,
    EXPIRED: (entity: string) => `${entity} expired`,
    CREATION_ERROR: (entity: string) =>
      `Error occurred while creating ${entity}.`,
    UPDATE_ERROR: (entity: string) =>
      `Error occurred while updating ${entity}.`,
    DELETE_ERROR: (entity: string) => `Invalid ID. Deletion failed ${entity}.`,
    REQUEST_NOT_FOUND: (entity: string) => `${entity} request not found`,
    APPROVAL_ERROR: (entity: string) =>
      `Error occurred while approving ${entity} request`,
    REJECTION_ERROR: (entity: string) =>
      `Error occurred while rejecting ${entity} request`,
    PENDING_REQUEST_EXISTS: (entity: string) =>
      `Pending ${entity} request already exists`,
    UNAUTHORIZED_ACTION: (entity: string) =>
      `Unauthorized action on ${entity} request`,
    INVALID_REQUEST_TYPE: (entity: string) =>
      `Request type is missing for this ${entity}`,
    INVALID_REQUEST: (entity: string) =>
      `You initiated this request, so you cannot ${entity} it`,
    INPROGRESS_REQUEST: (entity: string) =>
      `An update request for this ${entity} is already in progress`,
    FILE_MISMATCH: 'The file and its filename do not match',
  },
};
