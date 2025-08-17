#!/usr/bin/env node
import { server } from './server.js';
import dotenv from 'dotenv';
import http from 'http';
import { URL } from 'url';
import { zodToJsonSchema as convertZodToJsonSchema } from 'zod-to-json-schema';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;

// Store active connections and their states
const activeConnections = new Map();

// Use the official zod-to-json-schema library and flatten for MCP compatibility
function zodToJsonSchema(zodSchema, toolName = '') {
    console.log(`Converting schema for ${toolName}:`, typeof zodSchema);

    // Handle null/undefined schemas
    if (!zodSchema) {
        console.log(`${toolName}: No schema provided`);
        return {
            type: 'object',
            properties: {},
            required: []
        };
    }

    // If it's already a plain object (not a Zod schema), assume it's JSON schema
    if (typeof zodSchema !== 'object' || !zodSchema._def) {
        console.log(`${toolName}: Not a Zod schema, treating as JSON schema`);
        return zodSchema || { type: 'object', properties: {}, required: [] };
    }

    try {
        console.log(`${toolName}: Converting Zod schema using zod-to-json-schema`);
        const jsonSchema = convertZodToJsonSchema(zodSchema, {
            markdownDescription: true,
            dateStrategy: 'string',
            target: 'jsonSchema7'
        });

        // Flatten the schema for MCP compatibility
        // If the schema has a $ref and definitions, extract the actual schema
        let flattenedSchema;
        if (jsonSchema.$ref && jsonSchema.definitions) {
            // Extract the referenced definition
            const refKey = jsonSchema.$ref.replace('#/definitions/', '');
            flattenedSchema = jsonSchema.definitions[refKey];
        } else {
            flattenedSchema = jsonSchema;
        }

        // Ensure it has the required structure for MCP
        const mcpSchema = {
            type: flattenedSchema?.type || 'object',
            properties: flattenedSchema?.properties || {},
            required: flattenedSchema?.required || [],
            additionalProperties: flattenedSchema?.additionalProperties !== undefined ? flattenedSchema.additionalProperties : false
        };

        // Preserve any other properties (like descriptions, etc.)
        if (flattenedSchema) {
            Object.keys(flattenedSchema).forEach(key => {
                if (!['type', 'properties', 'required', 'additionalProperties'].includes(key)) {
                    mcpSchema[key] = flattenedSchema[key];
                }
            });
        }

        console.log(`${toolName}: Flattened schema:`, JSON.stringify(mcpSchema, null, 2));
        return mcpSchema;

    } catch (error) {
        console.error(`${toolName}: Error converting Zod schema:`, error);
        console.log(`${toolName}: Falling back to empty object schema`);

        return {
            type: 'object',
            properties: {},
            required: []
        };
    }
}

// Enhanced server capabilities extraction
async function getServerCapabilities() {
    try {
        console.log('=== getServerCapabilities called ===');

        const tools = [];
        const resources = [];

        // Handle tools with proper schema extraction
        if (server._registeredTools && typeof server._registeredTools === 'object') {
            console.log('_registeredTools keys:', Object.keys(server._registeredTools));

            for (const [name, tool] of Object.entries(server._registeredTools)) {
                console.log(`\n=== Processing tool: ${name} ===`);
                console.log('Tool object:', {
                    type: typeof tool,
                    keys: Object.keys(tool),
                    hasSchema: 'schema' in tool,
                    hasInputSchema: 'inputSchema' in tool,
                    hasHandler: 'handler' in tool
                });

                // Extract the schema - prioritize 'schema' over 'inputSchema'
                let toolSchema = tool.schema || tool.inputSchema;

                // Debug the schema
                if (toolSchema) {
                    console.log(`${name} schema details:`, {
                        type: typeof toolSchema,
                        constructor: toolSchema.constructor?.name,
                        hasKeys: Object.keys(toolSchema),
                        zodType: toolSchema._def?.typeName
                    });
                } else {
                    console.log(`${name}: No schema found`);
                }

                // Convert Zod schema to JSON Schema
                let inputSchema;
                if (toolSchema && toolSchema._def) {
                    console.log(`${name}: Converting Zod schema`);
                    inputSchema = zodToJsonSchema(toolSchema, name);
                } else {
                    console.log(`${name}: Using fallback schema`);
                    inputSchema = {
                        type: 'object',
                        properties: {},
                        required: []
                    };
                }

                tools.push({
                    name: name,
                    description: tool.description || `${name} - Amazon SP-API tool`,
                    inputSchema: inputSchema
                });

                console.log(`${name}: Final tool definition complete`);
            }
        }

        // Handle resources
        if (server._registeredResources && typeof server._registeredResources === 'object') {
            console.log('_registeredResources keys:', Object.keys(server._registeredResources));

            for (const [name, resource] of Object.entries(server._registeredResources)) {
                resources.push({
                    uri: `resource://${name}`,
                    name: name,
                    description: resource.description || `Resource: ${name}`,
                    mimeType: resource.mimeType || 'text/plain'
                });
            }
        }

        // Handle resource templates
        if (server._registeredResourceTemplates && typeof server._registeredResourceTemplates === 'object') {
            console.log('_registeredResourceTemplates keys:', Object.keys(server._registeredResourceTemplates));

            for (const [name, template] of Object.entries(server._registeredResourceTemplates)) {
                resources.push({
                    uri: template.uriTemplate || `template://${name}`,
                    name: name,
                    description: template.description || `Resource Template: ${name}`,
                    mimeType: template.mimeType || 'text/plain'
                });
            }
        }

        console.log(`=== FINAL: Found ${tools.length} tools and ${resources.length} resources ===`);

        // Debug output for tools
        if (tools.length > 0) {
            console.log('Tools with their schemas:');
            tools.forEach(tool => {
                console.log(`- ${tool.name}: ${Object.keys(tool.inputSchema.properties || {}).length} properties`);
                if (Object.keys(tool.inputSchema.properties || {}).length > 0) {
                    console.log(`  Properties: ${Object.keys(tool.inputSchema.properties).join(', ')}`);
                }
            });
        }

        return { tools, resources };
    } catch (error) {
        console.error('Error extracting server capabilities:', error);
        console.error('Stack trace:', error.stack);
        return { tools: [], resources: [] };
    }
}

// FIXED: Enhanced error handling for MCP message processing with correct tool calling
async function handleMcpMessage(message, transport, connectionId) {
    console.log(`[${connectionId}] Processing message:`, message.method);

    try {
        // Validate message structure
        if (!message || !message.method) {
            throw new Error('Invalid message: missing method');
        }

        // FIXED: Enhanced tool call handling - call the tool handler directly instead of server.callTool
        if (message.method === 'tools/call') {
            if (!message.params || !message.params.name) {
                throw new Error('Invalid tool call: missing tool name');
            }

            console.log(`[${connectionId}] === TOOL CALL DEBUG ===`);
            console.log(`[${connectionId}] Tool name: ${message.params.name}`);
            console.log(`[${connectionId}] Arguments:`, JSON.stringify(message.params.arguments || {}, null, 2));

            try {
                // FIXED: Access the tool directly and call its handler
                if (!server._registeredTools || !server._registeredTools[message.params.name]) {
                    const availableTools = server._registeredTools ? Object.keys(server._registeredTools) : [];
                    throw new Error(`Tool '${message.params.name}' not found. Available tools: ${availableTools.join(', ')}`);
                }

                const tool = server._registeredTools[message.params.name];
                console.log(`[${connectionId}] Found tool:`, {
                    name: message.params.name,
                    hasHandler: typeof tool.handler === 'function',
                    handlerType: typeof tool.handler
                });

                if (!tool.handler || typeof tool.handler !== 'function') {
                    throw new Error(`Tool '${message.params.name}' has no valid handler function`);
                }

                console.log(`[${connectionId}] Calling tool handler directly...`);

                // FIXED: Call the handler directly with the arguments
                const result = await tool.handler(message.params.arguments || {});

                console.log(`[${connectionId}] Tool execution completed successfully`);
                console.log(`[${connectionId}] Result type:`, typeof result);
                console.log(`[${connectionId}] Result:`, JSON.stringify(result, null, 2));

                // Validate result structure - MCP tools should return objects with content array
                if (!result) {
                    throw new Error('Tool handler returned null or undefined');
                }

                // If the result doesn't have the MCP structure, wrap it
                let mcpResult = result;
                if (!result.content || !Array.isArray(result.content)) {
                    mcpResult = {
                        content: [
                            {
                                type: 'text',
                                text: typeof result === 'string' ? result : JSON.stringify(result, null, 2)
                            }
                        ],
                        isError: false
                    };
                }

                return {
                    jsonrpc: '2.0',
                    id: message.id,
                    result: mcpResult
                };

            } catch (toolError) {
                console.error(`[${connectionId}] === TOOL ERROR DEBUG ===`);
                console.error(`[${connectionId}] Tool '${message.params.name}' error:`, {
                    message: toolError.message,
                    name: toolError.name,
                    code: toolError.code,
                    stack: toolError.stack
                });

                // Enhanced error classification
                let errorCode = -32603; // Default internal error
                let errorMessage = 'Tool execution failed';

                if (toolError.message?.includes('validation') ||
                    toolError.message?.includes('required') ||
                    toolError.message?.includes('invalid') ||
                    toolError.name === 'ZodError') {
                    errorCode = -32602;
                    errorMessage = 'Invalid params';
                } else if (toolError.message?.includes('not found')) {
                    errorCode = -32601;
                    errorMessage = 'Method not found';
                } else if (toolError.message?.includes('credentials') ||
                    toolError.message?.includes('authentication') ||
                    toolError.message?.includes('unauthorized')) {
                    errorCode = -31001; // Custom auth error
                    errorMessage = 'Authentication failed';
                } else if (toolError.message?.includes('rate limit') ||
                    toolError.message?.includes('quota')) {
                    errorCode = -30002; // Custom quota error
                    errorMessage = 'Rate limit exceeded';
                }

                return {
                    jsonrpc: '2.0',
                    id: message.id,
                    error: {
                        code: errorCode,
                        message: errorMessage,
                        data: {
                            toolName: message.params.name,
                            arguments: message.params.arguments,
                            error: toolError.message,
                            errorType: toolError.name || 'Error',
                            timestamp: new Date().toISOString()
                        }
                    }
                };
            }
        }

        if (message.method === 'resources/read') {
            if (!message.params || !message.params.uri) {
                throw new Error('Invalid resource read: missing URI');
            }

            console.log(`[${connectionId}] Reading resource: ${message.params.uri}`);

            // FIXED: Handle resource reading similarly - access directly if server.readResource doesn't work
            try {
                const result = await server.readResource(message.params.uri);
                return {
                    jsonrpc: '2.0',
                    id: message.id,
                    result: result
                };
            } catch (resourceError) {
                console.error(`[${connectionId}] Resource read error:`, resourceError);
                return {
                    jsonrpc: '2.0',
                    id: message.id,
                    error: {
                        code: -32002,
                        message: 'Resource not found',
                        data: {
                            uri: message.params.uri,
                            error: resourceError.message
                        }
                    }
                };
            }
        }

        // Handle standard MCP protocol methods
        switch (message.method) {
            case 'initialize':
                const capabilities = await getServerCapabilities();
                const initResult = {
                    jsonrpc: '2.0',
                    id: message.id,
                    result: {
                        protocolVersion: '2024-11-05',
                        capabilities: {
                            tools: {
                                listChanged: false
                            },
                            resources: {
                                subscribe: false,
                                listChanged: false
                            },
                            prompts: {
                                listChanged: false
                            },
                        },
                        serverInfo: {
                            name: 'Amazon SP-API & Ads-API MCP Server',
                            version: '1.0.0'
                        }
                    }
                };

                console.log(`[${connectionId}] Initialize response:`, JSON.stringify(initResult, null, 2));
                return initResult;

            case 'notifications/initialized':
                // This is a notification - no response needed
                console.log(`[${connectionId}] Client initialization complete`);
                return null;

            case 'tools/list':
                const { tools } = await getServerCapabilities();
                console.log(`[${connectionId}] Returning ${tools.length} tools`);

                return {
                    jsonrpc: '2.0',
                    id: message.id,
                    result: { tools }
                };

            case 'resources/list':
                const { resources } = await getServerCapabilities();
                console.log(`[${connectionId}] Returning ${resources.length} resources`);

                return {
                    jsonrpc: '2.0',
                    id: message.id,
                    result: { resources }
                };

            case 'resources/templates/list':
                const resourceTemplates = [];

                if (server._registeredResourceTemplates && typeof server._registeredResourceTemplates === 'object') {
                    for (const [name, template] of Object.entries(server._registeredResourceTemplates)) {
                        resourceTemplates.push({
                            uriTemplate: template.uriTemplate || `template://${name}`,
                            name: name,
                            description: template.description || `Resource Template: ${name}`,
                            mimeType: template.mimeType || 'text/plain'
                        });
                    }
                }

                return {
                    jsonrpc: '2.0',
                    id: message.id,
                    result: {
                        resourceTemplates: resourceTemplates
                    }
                };

            case 'prompts/list':
                return {
                    jsonrpc: '2.0',
                    id: message.id,
                    result: { prompts: [] }
                };

            case 'ping':
                return {
                    jsonrpc: '2.0',
                    id: message.id,
                    result: {}
                };

            default:
                console.log(`[${connectionId}] Unhandled method: ${message.method}`);
                return {
                    jsonrpc: '2.0',
                    id: message.id,
                    error: {
                        code: -32601,
                        message: `Method not found: ${message.method}`,
                        data: `Available methods: initialize, notifications/initialized, tools/list, resources/list, resources/templates/list, prompts/list, tools/call, resources/read, ping`
                    }
                };
        }
    } catch (error) {
        console.error(`[${connectionId}] Error handling message:`, error);
        console.error(`[${connectionId}] Stack trace:`, error.stack);

        return {
            jsonrpc: '2.0',
            id: message.id,
            error: {
                code: -32603,
                message: 'Internal error',
                data: error.message
            }
        };
    }
}

// Enhanced HTTP transport class
class McpHttpStreamTransport {
    constructor(req, res, connectionId) {
        this.req = req;
        this.res = res;
        this.connectionId = connectionId;
        this.closed = false;
        this.headersSent = false;
        this._connected = false;
        this._serverOnMessage = null;

        console.log(`[${connectionId}] New MCP HTTP stream transport`);

        this.req.on('close', () => {
            console.log(`[${connectionId}] Client disconnected`);
            this.close();
        });

        this.req.on('error', (err) => {
            console.error(`[${connectionId}] Request error:`, err);
            this.close();
        });
    }

    async start(onMessage) {
        if (typeof onMessage === 'function') {
            this._serverOnMessage = onMessage;
        }
        return Promise.resolve();
    }

    async sendMessage(message) {
        return this.send(message);
    }

    async send(message) {
        if (this.closed) {
            console.log(`[${this.connectionId}] Transport closed, cannot send message`);
            return;
        }

        try {
            const data = JSON.stringify(message, null, 2);
            console.log(`[${this.connectionId}] Sending response:`, data.substring(0, 500) + (data.length > 500 ? '...' : ''));

            if (!this.headersSent) {
                this.res.writeHead(200, {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, X-Connection-ID'
                });
                this.headersSent = true;
            }

            this.res.end(data, 'utf8');
            this.closed = true;
            activeConnections.delete(this.connectionId);

        } catch (error) {
            console.error(`[${this.connectionId}] Send error:`, error);
            this.close();
            throw error;
        }
    }

    async close() {
        if (this.closed) return;
        this.closed = true;

        console.log(`[${this.connectionId}] Closing transport`);
        activeConnections.delete(this.connectionId);

        try {
            if (!this.res.headersSent && !this.headersSent) {
                this.res.writeHead(200, {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                });
            }

            if (!this.res.writableEnded && !this.res.destroyed) {
                this.res.end();
            }
        } catch (err) {
            console.error(`[${this.connectionId}] Close error:`, err);
        }
    }
}

// Generate connection ID
function generateConnectionId() {
    return Math.random().toString(36).substring(2, 15);
}

// Create HTTP server with better error handling
const httpServer = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const connectionId = req.headers['x-connection-id'] || generateConnectionId();

    console.log(`[${connectionId}] ${req.method} ${url.pathname}`);

    // Set timeout for requests
    req.setTimeout(30000, () => {
        console.log(`[${connectionId}] Request timeout`);
        if (!res.headersSent) {
            res.writeHead(408, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Request timeout' }));
        }
    });

    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        res.writeHead(200, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, X-Connection-ID'
        });
        res.end();
        return;
    }

    // Health check with detailed information
    if (req.method === 'GET' && url.pathname === '/health') {
        try {
            const { tools, resources } = await getServerCapabilities();
            res.writeHead(200, {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            });
            res.end(JSON.stringify({
                status: 'ok',
                timestamp: new Date().toISOString(),
                service: 'Amazon SP-API MCP Server',
                transport: 'streamable-http',
                capabilities: {
                    tools: tools.length,
                    resources: resources.length,
                    toolNames: tools.slice(0, 5).map(t => t.name), // First 5 tools
                    resourceNames: resources.slice(0, 5).map(r => r.name) // First 5 resources
                },
                activeConnections: activeConnections.size,
                serverInfo: {
                    nodeVersion: process.version,
                    platform: process.platform,
                    uptime: process.uptime()
                }
            }, null, 2));
        } catch (error) {
            console.error(`[${connectionId}] Health check error:`, error);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                status: 'error',
                error: error.message,
                timestamp: new Date().toISOString()
            }));
        }
        return;
    }

    // MCP endpoint
    if (url.pathname === '/mcp') {
        if (req.method === 'GET') {
            res.writeHead(200, {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            });
            res.end(JSON.stringify({
                message: 'MCP Server Ready',
                connectionId: connectionId,
                transport: 'streamable-http',
                protocolVersion: '2024-11-05',
                timestamp: new Date().toISOString()
            }, null, 2));
            return;
        }

        if (req.method === 'POST') {
            console.log(`[${connectionId}] New MCP POST request`);

            let body = '';
            let bodySize = 0;
            const MAX_BODY_SIZE = 1024 * 1024; // 1MB limit

            req.setEncoding('utf8');

            req.on('data', chunk => {
                bodySize += chunk.length;
                if (bodySize > MAX_BODY_SIZE) {
                    console.log(`[${connectionId}] Request too large: ${bodySize} bytes`);
                    res.writeHead(413, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Request too large' }));
                    return;
                }
                body += chunk;
            });

            req.on('end', async () => {
                console.log(`[${connectionId}] Full body received (${body.length} chars)`);

                try {
                    if (!body.trim()) {
                        console.log(`[${connectionId}] Empty body - sending error`);
                        res.writeHead(400, {
                            'Content-Type': 'application/json',
                            'Access-Control-Allow-Origin': '*'
                        });
                        res.end(JSON.stringify({ error: 'Empty request body' }));
                        return;
                    }

                    const message = JSON.parse(body);
                    console.log(`[${connectionId}] Parsed message:`, {
                        method: message.method,
                        id: message.id,
                        hasParams: !!message.params
                    });

                    const response = await handleMcpMessage(message, null, connectionId);

                    // Handle notifications (which return null - no response needed)
                    if (response === null) {
                        console.log(`[${connectionId}] Notification processed - no response`);
                        res.writeHead(204, {
                            'Access-Control-Allow-Origin': '*',
                            'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
                            'Access-Control-Allow-Headers': 'Content-Type, X-Connection-ID'
                        });
                        res.end();
                        return;
                    }

                    console.log(`[${connectionId}] Generated response for method: ${message.method}`);

                    res.writeHead(200, {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*',
                        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
                        'Access-Control-Allow-Headers': 'Content-Type, X-Connection-ID'
                    });

                    const responseData = JSON.stringify(response, null, 2);
                    console.log(`[${connectionId}] Sending response (${responseData.length} chars)`);
                    res.end(responseData);

                } catch (error) {
                    console.error(`[${connectionId}] Error processing request:`, error);
                    console.error(`[${connectionId}] Request body was:`, body.substring(0, 200));

                    const errorResponse = {
                        jsonrpc: '2.0',
                        id: null,
                        error: {
                            code: -32700,
                            message: 'Parse error',
                            data: error.message
                        }
                    };

                    res.writeHead(400, {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*'
                    });
                    res.end(JSON.stringify(errorResponse, null, 2));
                }
            });

            req.on('error', (error) => {
                console.error(`[${connectionId}] Request error:`, error);
                if (!res.headersSent) {
                    res.writeHead(500, {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*'
                    });
                    res.end(JSON.stringify({ error: 'Request error', details: error.message }));
                }
            });

            return;
        }
    }

    // 404 for other paths
    res.writeHead(404, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify({
        error: 'Not found',
        path: url.pathname,
        availablePaths: ['/health', '/mcp']
    }));
});

// Initialize and start server
async function startServer() {
    console.log('Initializing MCP server...');

    try {
        // Get initial capabilities
        const { tools, resources } = await getServerCapabilities();
        console.log(`Server initialized with ${tools.length} tools and ${resources.length} resources`);

        if (tools.length > 0) {
            console.log('Available tools:', tools.map(t => t.name).join(', '));
            console.log('\nTool schemas:');
            tools.forEach(tool => {
                const propCount = Object.keys(tool.inputSchema.properties || {}).length;
                console.log(`- ${tool.name}: ${propCount} properties`);
                if (propCount > 0) {
                    console.log(`  Properties: ${Object.keys(tool.inputSchema.properties).join(', ')}`);
                }
            });
        }

        if (resources.length > 0) {
            console.log('Available resources:', resources.map(r => r.name).join(', '));
        }

        httpServer.listen(PORT, '0.0.0.0', () => {
            console.log(`🚀 MCP Server listening on port ${PORT}`);
            console.log(`📊 Health: http://localhost:${PORT}/health`);
            console.log(`🔗 MCP: http://localhost:${PORT}/mcp`);
            console.log('');
            console.log('For MCP Inspector:');
            console.log('  Transport: Streamable HTTP');
            console.log(`  URL: http://localhost:${PORT}/mcp`);
            console.log('');
            console.log('Test commands:');
            console.log(`curl -X POST http://localhost:${PORT}/mcp -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1.0"}}}'`);
            console.log(`curl -X POST http://localhost:${PORT}/mcp -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}'`);
        });
    } catch (error) {
        console.error('Failed to initialize server:', error);
        throw error;
    }
}

// Graceful shutdown
const shutdown = (signal) => {
    console.log(`\nReceived ${signal}, shutting down gracefully...`);

    for (const transport of activeConnections.values()) {
        transport.close();
    }

    httpServer.close((err) => {
        if (err) {
            console.error('Error during server shutdown:', err);
            process.exit(1);
        }
        console.log('Server closed successfully');
        process.exit(0);
    });

    // Force exit after 10 seconds
    setTimeout(() => {
        console.log('Forcing exit...');
        process.exit(1);
    }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    console.error('Stack:', error.stack);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    console.error('Stack:', reason?.stack);
    process.exit(1);
});

// Start the server
startServer().catch((error) => {
    console.error('Failed to start server:', error);
    console.error('Stack:', error.stack);
    process.exit(1);
});