export type IntegrationType = 'trigger' | 'action';

export interface IntegrationField {
  key: string;
  label: string;
  type: 'string' | 'number' | 'boolean' | 'dictionary' | 'array';
  required: boolean;
}

export interface IntegrationDefinition {
  id: string;
  name: string;
  type: IntegrationType;
  description: string;
  fields: IntegrationField[];
}

export interface ExecutionContext {
  workflowId: string;
  executionId: string;
  stepId: string;
  previousStepData: Record<string, any>;
}

export interface IntegrationHandler<T = any, R = any> {
  execute: (config: T, context: ExecutionContext) => Promise<R>;
}
