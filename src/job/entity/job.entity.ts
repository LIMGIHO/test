export enum JobStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export class Job {
  public id: string;
  public deviceId: string;
  public command: string;
  public status: string;
  public createdAt: string;
  public startedAt: string;
  public completedAt: string;

  constructor(
    id: string,
    deviceId: string,
    command: string,
    status: string,
    createdAt: string,
    startedAt: string,
    completedAt: string,
  ) {
    this.id = id;
    this.deviceId = deviceId;
    this.command = command;
    this.status = status;
    this.createdAt = createdAt;
    this.startedAt = startedAt;
    this.completedAt = completedAt;
  }
}
