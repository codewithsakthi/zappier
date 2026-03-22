"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntegrationDefinitions = exports.Integrations = void 0;
var webhook_1 = require("./webhook");
var http_1 = require("./http");
var email_1 = require("./email");
exports.Integrations = {
    'webhook-trigger': webhook_1.WebhookTrigger,
    'http-request': http_1.HttpAction,
    'email-send': email_1.EmailAction,
};
exports.IntegrationDefinitions = [
    webhook_1.WebhookDefinition,
    http_1.HttpActionDefinition,
    email_1.EmailActionDefinition,
];
