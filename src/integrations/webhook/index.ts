import { IntegrationDefinition, IntegrationHandler, ExecutionContext } from '../types';

export const WebhookDefinition: IntegrationDefinition = {
  id: 'webhook-trigger',
  name: 'Webhook',
  type: 'trigger',
  description: 'Triggers when a webhook receives a payload',
  fields: [],
};

// For triggers, the "execute" acts as mostly a passthrough since data comes from outside
export const WebhookTrigger: IntegrationHandler<any, any> = {
  execute: async (config: any, context: ExecutionContext) => {
    // The previousStepData will contain the actual webhook payload injected by the Webhook Receiver API
    return context.previousStepData;
  },
};
