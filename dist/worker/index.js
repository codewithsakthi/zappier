"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
var bullmq_1 = require("bullmq");
var ioredis_1 = __importDefault(require("ioredis"));
var prisma_1 = __importDefault(require("../lib/prisma"));
var integrations_1 = require("../integrations");
var connection = new ioredis_1.default(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
});
function processStep(step, context) {
    return __awaiter(this, void 0, void 0, function () {
        var handler, config, configString, resolvedConfigString, finalConfig;
        return __generator(this, function (_a) {
            handler = integrations_1.Integrations[step.actionId];
            if (!handler) {
                throw new Error("Integration ".concat(step.actionId, " not found"));
            }
            config = {};
            if (step.config) {
                try {
                    config = JSON.parse(step.config);
                }
                catch (e) {
                    config = {};
                }
            }
            configString = JSON.stringify(config);
            resolvedConfigString = configString.replace(/\{\{(.*?)\}\}/g, function (match, variable) {
                // Assuming context has keys like previousStepData
                var keys = variable.trim().split('.');
                var value = context;
                for (var _i = 0, keys_1 = keys; _i < keys_1.length; _i++) {
                    var key = keys_1[_i];
                    value = value === null || value === void 0 ? void 0 : value[key];
                }
                return value ? value : match;
            });
            finalConfig = JSON.parse(resolvedConfigString);
            return [2 /*return*/, handler.execute(finalConfig, context)];
        });
    });
}
var worker = new bullmq_1.Worker('workflow-executions', function (job) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, workflowId, payload, execution, steps, currentStep_1, context, stepResult, stepError_1, error_1;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = job.data, workflowId = _a.workflowId, payload = _a.payload;
                console.log("[Worker] Executing Workflow: ".concat(workflowId));
                return [4 /*yield*/, prisma_1.default.execution.create({
                        data: {
                            workflowId: workflowId,
                            status: 'running',
                        },
                    })];
            case 1:
                execution = _b.sent();
                _b.label = 2;
            case 2:
                _b.trys.push([2, 13, , 15]);
                return [4 /*yield*/, prisma_1.default.workflowStep.findMany({
                        where: { workflowId: workflowId },
                    })];
            case 3:
                steps = _b.sent();
                if (steps.length === 0) {
                    throw new Error('No steps found for workflow');
                }
                currentStep_1 = steps.find(function (s) { return s.type === 'trigger'; });
                context = {
                    workflowId: workflowId,
                    executionId: execution.id,
                    stepId: (currentStep_1 === null || currentStep_1 === void 0 ? void 0 : currentStep_1.id) || '',
                    previousStepData: payload || {}, // Initial payload from webhook
                };
                _b.label = 4;
            case 4:
                if (!currentStep_1) return [3 /*break*/, 11];
                context.stepId = currentStep_1.id;
                _b.label = 5;
            case 5:
                _b.trys.push([5, 8, , 10]);
                return [4 /*yield*/, processStep(currentStep_1, context)];
            case 6:
                stepResult = _b.sent();
                return [4 /*yield*/, prisma_1.default.log.create({
                        data: {
                            executionId: execution.id,
                            stepId: currentStep_1.id,
                            status: 'success',
                            message: 'Step executed successfully',
                            stepData: JSON.stringify(stepResult),
                        },
                    })];
            case 7:
                _b.sent();
                context.previousStepData = stepResult;
                if (currentStep_1.nextStepId) {
                    currentStep_1 = steps.find(function (s) { return s.id === currentStep_1.nextStepId; });
                }
                else {
                    currentStep_1 = undefined;
                }
                return [3 /*break*/, 10];
            case 8:
                stepError_1 = _b.sent();
                return [4 /*yield*/, prisma_1.default.log.create({
                        data: {
                            executionId: execution.id,
                            stepId: currentStep_1.id,
                            status: 'failed',
                            message: stepError_1.message,
                        },
                    })];
            case 9:
                _b.sent();
                throw stepError_1; // Stop execution on first failure
            case 10: return [3 /*break*/, 4];
            case 11: 
            // 3. Mark Execution Success
            return [4 /*yield*/, prisma_1.default.execution.update({
                    where: { id: execution.id },
                    data: { status: 'success', completedAt: new Date() },
                })];
            case 12:
                // 3. Mark Execution Success
                _b.sent();
                console.log("[Worker] Execution ".concat(execution.id, " completed successfully"));
                return [3 /*break*/, 15];
            case 13:
                error_1 = _b.sent();
                console.error("[Worker] Execution ".concat(execution.id, " failed:"), error_1.message);
                return [4 /*yield*/, prisma_1.default.execution.update({
                        where: { id: execution.id },
                        data: { status: 'failed', completedAt: new Date() },
                    })];
            case 14:
                _b.sent();
                return [3 /*break*/, 15];
            case 15: return [2 /*return*/];
        }
    });
}); }, { connection: connection });
worker.on('ready', function () {
    console.log('[Worker] Worker started and waiting for jobs...');
});
worker.on('error', function (err) {
    console.error('[Worker] Error:', err);
});
