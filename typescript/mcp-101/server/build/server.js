"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const z = __importStar(require("zod/v4"));
const promises_1 = __importDefault(require("node:fs/promises"));
const NWS_API_BASE = "https://api.weather.gov";
const USER_AGENT = "weather-app/1.0";
// Create server instance
const serverInfo = {
    name: "weather",
    version: "1.0.0",
};
const serverOptions = {
    capabilities: {
        resources: {},
        tools: {},
        prompts: {},
    },
};
const server = new mcp_js_1.McpServer(serverInfo, serverOptions);
server.registerResource("users-data", "users://all", {
    description: "Resource for user data",
    title: "User Data",
    mimeType: "application/json",
}, async (uri) => {
    try {
        const users = await import("./data/users.json", {
            with: { type: "json" },
        }).then((module) => module.default);
        return {
            contents: [
                {
                    uri: uri.href,
                    mimeType: "application/json",
                    text: JSON.stringify(users, null, 2),
                },
            ],
        };
    }
    catch {
        return {
            contents: [
                {
                    uri: uri.href,
                    mimeType: "application/json",
                    text: `Failed to load user data`,
                },
            ],
        };
    }
});
// Define a simple tool handler
/*
   registerTool<OutputArgs extends ZodRawShapeCompat | AnySchema, InputArgs extends undefined | ZodRawShapeCompat | AnySchema = undefined>
   (    name: string,
       config: {
        title?: string;
        description?: string;
        inputSchema?: InputArgs;
        outputSchema?: OutputArgs;
        annotations?: ToolAnnotations;
        _meta?: Record<string, unknown>;
    }, cb: ToolCallback<InputArgs>): RegisteredTool;

*/
server.registerTool("weather-info", {
    description: "Get weather information",
    inputSchema: z.object({
        location: z.string().describe("Location for weather"),
    }),
    annotations: {
        title: "Weather Information",
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
    },
}, async (input) => {
    try {
        const weatherReport = await fetchWeatherInfo(input.location);
        return {
            content: [
                {
                    type: "text",
                    text: `Weather information for ${input.location}: ${JSON.stringify(weatherReport)}`,
                },
            ],
        };
    }
    catch {
        return {
            content: [
                { type: "text", text: `Failed to fetch weather information` },
            ],
        };
    }
});
server.registerTool("create-user", {
    description: "Create a user in database",
    inputSchema: z.object({
        name: z.string().describe("Name of the user"),
        email: z.string().describe("Email address of the user"),
        address: z.string().describe("Address of the user"),
        phone: z.string().describe("Phone number of the user"),
    }),
    annotations: {
        title: "Create User",
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
    },
}, async (input) => {
    try {
        const userId = await createUser(input);
        return {
            content: [
                {
                    type: "text",
                    text: `User created: ${input.name} with id: ${userId}`,
                },
            ],
        };
    }
    catch {
        return {
            content: [
                { type: "text", text: `Failed to fetch weather information` },
            ],
        };
    }
});
const createUser = async (input) => {
    // Simulate user creation logic
    const users = await import("./data/users.json", {
        with: { type: "json" },
    }).then((module) => module.default);
    const newUser = { id: users.length + 1, ...input };
    users.push(newUser);
    promises_1.default.writeFile("./src/data/users.json", JSON.stringify(users, null, 2));
    return newUser.id;
};
const fetchWeatherInfo = async (location) => {
    const response = await fetch(`${NWS_API_BASE}/points/${location}`, {
        headers: {
            "User-Agent": USER_AGENT,
        },
    });
    return response.json();
};
async function main() {
    console.log("Starting weather MCP server...");
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.log("Server connected");
}
main().catch(console.error);
