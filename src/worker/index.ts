import 'dotenv/config';
console.log('Worker startup DB_URL:', process.env.DATABASE_URL?.substring(0, 15));
import { Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import prisma from '../lib/prisma';
import { Integrations } from '../integrations';

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

async function processStep(step: any, context: any) {
  const handler = Integrations[step.actionId as keyof typeof Integrations];
  if (!handler) {
    throw new Error(`Integration ${step.actionId} not found`);
  }

  // Very basic field mapping (e.g., config maps a field to `{{trigger.id}}`)
  // In a real app, this would use a parser like Handlebars or custom regex replacement
  let config = {};
  if (step.config) {
    try {
      config = JSON.parse(step.config);
    } catch (e) {
      config = {};
    }
  }

  // Dynamic variable replacement
  const configString = JSON.stringify(config);
  const resolvedConfigString = configString.replace(/\"\{\{(.*?)\}\}\"/g, (match, variable) => {
    // Case 1: The entire value is a variable like "{{previousStepData}}"
    // We want to preserve the actual type (object, number, etc.)
    const keys = variable.trim().split('.');
    let value = context;
    for (const key of keys) {
      value = value?.[key];
    }
    return value !== undefined ? JSON.stringify(value) : match;
  }).replace(/\{\{(.*?)\}\}/g, (match, variable) => {
    // Case 2: Variable is part of a string like "Hello {{user.name}}"
    const keys = variable.trim().split('.');
    let value = context;
    for (const key of keys) {
      value = value?.[key];
    }
    if (typeof value === 'object') return JSON.stringify(value);
    return value !== undefined ? String(value) : match;
  });

  const finalConfig = JSON.parse(resolvedConfigString);

  return handler.execute(finalConfig, context);
}

const worker = new Worker('workflow-executions', async (job: Job) => {
  const { workflowId, payload } = job.data;
  console.log(`[Worker] Executing Workflow: ${workflowId}`);

  // 1. Create Execution Record
  const execution = await prisma.execution.create({
    data: {
      workflowId,
      status: 'running',
    },
  });

  try {
    // 2. Fetch Workflow Steps
    const steps = await prisma.workflowStep.findMany({
      where: { workflowId },
    });

    if (steps.length === 0) {
      throw new Error('No steps found for workflow');
    }

    // Sort or trace linked list (simplified: assume order or trace nextStepId)
    // For this prototype we will just use the first step (trigger), and then follow nextStepId
    let currentStep = steps.find((s: any) => s.type === 'trigger');
    let context = {
      workflowId,
      executionId: execution.id,
      stepId: currentStep?.id || '',
      previousStepData: payload || {}, // Initial payload from webhook
    };

    while (currentStep) {
      context.stepId = currentStep.id;
      
      try {
        const stepResult = await processStep(currentStep, context);
        
        await prisma.log.create({
          data: {
            executionId: execution.id,
            stepId: currentStep.id,
            status: 'success',
            message: 'Step executed successfully',
            stepData: JSON.stringify(stepResult),
          },
        });

        context.previousStepData = stepResult;
        
        if (currentStep.nextStepId) {
          currentStep = steps.find((s: any) => s.id === currentStep!.nextStepId);
        } else {
          currentStep = undefined;
        }
      } catch (stepError: any) {
        await prisma.log.create({
          data: {
            executionId: execution.id,
            stepId: currentStep.id,
            status: 'failed',
            message: stepError.message,
          },
        });
        throw stepError; // Stop execution on first failure
      }
    }

    // 3. Mark Execution Success
    await prisma.execution.update({
      where: { id: execution.id },
      data: { status: 'success', completedAt: new Date() },
    });

    console.log(`[Worker] Execution ${execution.id} completed successfully`);
  } catch (error: any) {
    console.error(`[Worker] Execution ${execution.id} failed:`, error.message);
    await prisma.execution.update({
      where: { id: execution.id },
      data: { status: 'failed', completedAt: new Date() },
    });
  }
}, { connection: connection as any });

worker.on('ready', () => {
  console.log('[Worker] Worker started and waiting for jobs...');
});

worker.on('error', err => {
  console.error('[Worker] Error:', err);
});
