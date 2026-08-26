import { Device, DeviceStatus } from "src/device/entity/device.entity";
import { DEVICE_LIST } from "./device-mock-data";
import { Job } from "src/job/entity/job.entity";
import { NodeJsonDB } from "./node-json-db";

export class WebSocketServerService {
    private devices: Device[];
    private jobs: Map<string, Job> = new Map();
    constructor(
        private readonly db: NodeJsonDB
    ) {
        this.devices = DEVICE_LIST;
    }
    getDevicesList(): Promise<Device[]> {
        return Promise.resolve(this.devices);
    }

    async getDevice(deviceId: string): Promise<Device | undefined> {
        return this.db.getDeviceById(deviceId);
    }

    async createDeviceJob(deviceId: string, status: DeviceStatus): Promise<void> {
        return await this.db.updateDeviceStatus(deviceId, status);        
    }

    async createJob(job: Job): Promise<void> {
        return await this.db.addJob(job);
    }

    async getJobById(jobId: string): Promise<Job | undefined> {
        console.log(jobId)
        const job = await this.db.getJobById(jobId);
        console.log("==", job)
        return job;
    }
}