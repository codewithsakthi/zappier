import { WebhookTrigger, WebhookDefinition } from './webhook';
import { HttpAction, HttpActionDefinition } from './http';
import { EmailAction, EmailActionDefinition } from './email';

export const Integrations = {
  'webhook-trigger': WebhookTrigger,
  'http-request': HttpAction,
  'email-send': EmailAction,
};

export const IntegrationDefinitions = [
  WebhookDefinition,
  HttpActionDefinition,
  EmailActionDefinition,
];
