export const ERROR_MESSAGE = {
  DEVICE_WEBSOCKET_URL_NOT_DEFINED: 'DEVICE_WEBSOCKET_URL is not defined.',
  DEVICE_NOT_ONLINE: (status: string) =>
    `Device is not online(${status}}). Try again later.`,
  DEVICE_NOT_FOUND: 'Device not found',
  DEVICEID_REQUIRED: 'DeviceId is required',
  DEVICE_JOB_IN_PROGRESS: 'Device job is already in progress.',
  DEVICE_JOB_CREATION_FAILED: 'Device job create failed.',

  JOBID_REQUIRED: 'JobId is Required',
  JOB_NOT_FOUND: 'Job not found',

  REQUESTID_REQUIRED: 'Request ID is required',

  WEBSOCKET_TIMEOUT: 'WebSocket request timeout',
  WEBSOCKET_CONNECTION_FAILED: 'WebSocket connection failed.',

  UNHANDLED_MESSAGE_TYPE: (type: string) => `Unhandled message type: ${type}}`,
} as const;

export const SUCCESS_MESSAGE = {
  JOB_SET_SUCCESS: 'Job set successfully',
};
