export enum JobStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export class Job {
  public jobId: string;
  public deviceId: string;
  public command: string;
  public status: string;
  public createdAt: string;
  public startedAt: string;
  public completedAt: string;

  constructor(
    jobId: string,
    deviceId: string,
    command: string,
    status: string,
    createdAt: string,
    startedAt: string,
    completedAt: string,
  ) {
    this.jobId = jobId;
    this.deviceId = deviceId;
    this.command = command;
    this.status = status;
    this.createdAt = createdAt;
    this.startedAt = startedAt;
    this.completedAt = completedAt;
  }

  changeStatus(status: JobStatus) {
    this.status = status;
  }

  setComplete(date: string = new Date().toISOString()) {
    this.completedAt = date;
  }
}
