export enum DeviceStatus {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
  BUSY = 'BUSY',
}

export class Device {
  public deviceId: string;
  public name: string;
  public deviceStatus: DeviceStatus;

  constructor(deviceId: string, name: string) {
    this.deviceId = deviceId;
    this.name = name;
    this.deviceStatus = DeviceStatus.OFFLINE;
  }

  changeStatus(status: DeviceStatus) {
    this.deviceStatus = status;
  }
}
