import { Queue } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

export const executionQueue = new Queue('workflow-executions', { connection });

export async function enqueueWorkflow(workflowId: string, payload: any) {
  await executionQueue.add('execute', { workflowId, payload });
}
