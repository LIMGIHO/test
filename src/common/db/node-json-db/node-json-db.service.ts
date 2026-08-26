import { Config, JsonDB } from 'node-json-db';
import { Device } from 'src/device/entity/device.entity';
import { DEVICE_LIST } from './device-mock-data';
import { Injectable } from '@nestjs/common';
import { Job, JobStatus } from 'src/job/entity/job.entity';

@Injectable()
export class NodeJsonDBService {
  private db: any;

  constructor() {
    this.db = new JsonDB(new Config('mock-server/db', true, true, '/'));
    this.initialize();
  }

  private async initialize(): Promise<void> {
    if (!(await this.db.exists('/devices'))) {
      await this.db.push('/devices', DEVICE_LIST);
    }
    if (!(await this.db.exists('/jobs'))) {
      await this.db.push('/jobs', []);
    }
  }

  async getDevices(): Promise<any[]> {
    return await this.db.getData('/devices');
  }

  async getDeviceById(deviceId: string): Promise<Device | undefined> {
    const device = await this.db.find(
      '/devices',
      (device) => device.deviceId === deviceId,
    );
    return device;
  }

  async getJobs(): Promise<any[]> {
    return await this.db.getData('/jobs');
  }

  async getJobById(jobId: string): Promise<Job | undefined> {
    const index = await this.db.getIndex('/jobs', jobId, 'jobId');
    if (index === -1) {
      return undefined;
    }
    const job = await this.db.getObject(`/jobs[${index}]`);
    return job;
  }

  async addJob(job: Job): Promise<void> {
    const jobs = await this.getJobs();
    jobs.push(job);
    await this.db.push('/jobs', jobs);
  }

  async deleteJob(jobId: string): Promise<void> {
    const index = await this.db.getIndex('/jobs', jobId, 'jobId');
    if (index === -1) {
      return;
    }
    await this.db.delete(`/jobs[${index}]`);
  }

  async updateDeviceStatus(deviceId: string, status: string): Promise<void> {
    const devices = await this.getDevices();
    const deviceIndex = devices.findIndex(
      (device) => device.deviceId === deviceId,
    );
    if (deviceIndex !== -1) {
      devices[deviceIndex].deviceStatus = status;
      await this.db.push('/devices', devices);
    }
  }

  async updateJobStatus(jobId: string, status: JobStatus): Promise<void> {
    const index = await this.db.getIndex('/jobs', jobId, 'jobId');
    if (index === -1) {
      return;
    }
    await this.db.push(`/jobs[${index}]/status`, status);
  }

  async updateJobCompleteAt(
    jobId: string,
    date: string = new Date().toISOString(),
  ): Promise<void> {
    const index = await this.db.getIndex('/jobs', jobId, 'jobId');
    if (index === -1) {
      return;
    }
    await this.db.push(`/jobs[${index}]/completeAt`, date);
  }
}
