import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import axios from 'axios';
import { z } from 'zod';

const BASE_URL = process.env.SAAS_API_URL || '';
const JWT_TOKEN = process.env.SAAS_JWT_TOKEN || '';
const API_KEY = process.env.SAAS_API_KEY || '';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    Authorization: `Bearer ${JWT_TOKEN}`,
    'x-api-key': API_KEY,
  },
});

const server = new McpServer({
  name: 'saas-gateway-mcp',
  version: '1.0.0',
});

// Tool 1: get quota status
server.tool(
  'get_quota',
  'Get the current billing quota and plan status for the tenant',
  {},
  async () => {
    const { data } = await api.get('/billing/quota');
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  },
);

// Tool 2: get usage stats
server.tool(
  'get_usage_stats',
  'Get usage analytics for the tenant over a period of days',
  {
    days: z.number().optional().describe('Number of days to look back (default 7)'),
  },
  async ({ days }) => {
    const { data } = await api.get(`/usage/stats?days=${days || 7}`);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  },
);

// Tool 3: get recent logs
server.tool(
  'get_recent_logs',
  'Get recent API request logs for the tenant',
  {
    limit: z.number().optional().describe('Number of logs to return (default 20)'),
  },
  async ({ limit }) => {
    const { data } = await api.get(`/usage/logs?limit=${limit || 20}`);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  },
);

// Tool 4: list api keys
server.tool(
  'list_api_keys',
  'List all API keys for the tenant',
  {},
  async () => {
    const { data } = await api.get('/api-keys');
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  },
);

// Tool 5: create api key
server.tool(
  'create_api_key',
  'Create a new API key for the tenant',
  {
    name: z.string().describe('Name for the API key'),
  },
  async ({ name }) => {
    const { data } = await api.post('/api-keys', { name });
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  },
);

// Tool 6: upgrade plan
server.tool(
  'upgrade_plan',
  'Upgrade or downgrade the tenant plan',
  {
    plan: z.enum(['free', 'pro']).describe('Plan to switch to'),
  },
  async ({ plan }) => {
    const { data } = await api.patch('/billing/upgrade', { plan });
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  },
);

// start server
const transport = new StdioServerTransport();
await server.connect(transport);