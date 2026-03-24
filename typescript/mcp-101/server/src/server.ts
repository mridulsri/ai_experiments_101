import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import * as z from "zod/v4";
import fs from "node:fs/promises";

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

const server = new McpServer(serverInfo, serverOptions);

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

server.registerTool(
  "weather-info",
  {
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
  },
  async (input) => {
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
    } catch {
      return {
        content: [{ type: "text", text: `Failed to fetch weather information` }],
      };
    }
  },
);

server.registerTool(
  "create-user",
  {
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
  },
  async (input) => {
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
    } catch {
      return {
        content: [{ type: "text", text: `Failed to fetch weather information` }],
      };
    }
  },
);

const createUser = async (input: {
  name: string;
  email: string;
  address: string;
  phone: string;
}) => {
  // Simulate user creation logic
  const users = await import('./data/users.json', {
    with: { type: "json" },
  }).then((module) => module.default);

  const newUser = { id: users.length + 1, ...input };
  users.push(newUser);
  fs.writeFile("./src/data/users.json", JSON.stringify(users, null, 2));
  return newUser.id;
};


const fetchWeatherInfo = async (location: string) => {
  const response = await fetch(`${NWS_API_BASE}/points/${location}`, {
    headers: {
      "User-Agent": USER_AGENT, 
    },
  });
  return response.json();
};

async function main() {
  console.log("Starting weather MCP server...");
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.log("Server connected");
}

main().catch(console.error);
