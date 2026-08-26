import { Device, DeviceStatus } from 'src/device/entity/device.entity';

export const DEVICE_LIST: Device[] = [
  {
    deviceId: 'DEVICE_001',
    name: 'Galaxy S25',
    deviceStatus: DeviceStatus.ONLINE,
  },
  {
    deviceId: 'DEVICE_002',
    name: 'Galaxy S24',
    deviceStatus: DeviceStatus.OFFLINE,
  },
  {
    deviceId: 'DEVICE_003',
    name: 'Galaxy Z Fold6',
    deviceStatus: DeviceStatus.BUSY,
  },
  {
    deviceId: 'DEVICE_004',
    name: 'Galaxy Z Flip6',
    deviceStatus: DeviceStatus.ONLINE,
  },
  {
    deviceId: 'DEVICE_005',
    name: 'Galaxy A55',
    deviceStatus: DeviceStatus.OFFLINE,
  },
];
