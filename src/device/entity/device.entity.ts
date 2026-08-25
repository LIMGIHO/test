export enum DeviceStatus {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
  BUSY = 'BUSY',
}

export class Device {
  public deviceId: string;
  public deviceStatus: DeviceStatus;

  constructor(deviceId: string) {
    this.deviceId = deviceId;
    this.deviceStatus = DeviceStatus.OFFLINE;
  }
}
