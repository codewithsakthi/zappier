import { IntegrationDefinition, IntegrationHandler, ExecutionContext } from '../types';

export const HttpActionDefinition: IntegrationDefinition = {
  id: 'http-request',
  name: 'HTTP Request',
  type: 'action',
  description: 'Send an HTTP request to an external API',
  fields: [
    { key: 'method', label: 'Method (GET/POST/PUT/DELETE)', type: 'string', required: true },
    { key: 'url', label: 'URL', type: 'string', required: true },
    { key: 'headers', label: 'Headers (JSON string)', type: 'string', required: false },
    { key: 'body', label: 'Body (JSON string)', type: 'string', required: false },
  ],
};

export const HttpAction: IntegrationHandler = {
  execute: async (config: any, context: ExecutionContext) => {
    try {
      const method = config.method || 'GET';
      const url = config.url;
      
      let headers = {};
      if (config.headers) {
        headers = typeof config.headers === 'string' ? JSON.parse(config.headers) : config.headers;
      }
      
      const body = config.body;

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase()) && body 
          ? (typeof body === 'string' ? body : JSON.stringify(body)) 
          : undefined,
      });

      const text = await response.text();
      let data = text;
      try {
        data = JSON.parse(text);
      } catch (e) {
        // Not JSON
      }

      return {
        status: response.status,
        data,
      };
    } catch (error: any) {
      throw new Error(`HTTP Request Failed: ${error.message}`);
    }
  },
};
