import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { initDatabase } from '@/lib/dbInit';

export const dynamic = 'force-dynamic';

const MCP_TOOLS = [
  {
    name: 'search_courses',
    description: 'Search WeLearn Academy diplomas, certificates, and bootcamps by keyword or category.',
    inputSchema: {
      type: 'object',
      properties: {
        search: { type: 'string', description: 'Optional keyword to match title, description, or topics.' },
        category: { type: 'string', description: 'Optional course category filter.' },
      },
    },
  },
  {
    name: 'list_bootcamps',
    description: 'List active weekend bootcamps offered by WeLearn Academy.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_academy_info',
    description: 'Get verified institution details, mission, vision, stats, address, affiliation, and contact information.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

async function executeTool(name, args = {}) {
  const db = await createConnection();
  await initDatabase();

  if (name === 'search_courses') {
    let query = "SELECT id, title, category, duration, mode, price, rating, description, topics, salary_range, badge FROM courses WHERE status IN ('Published','Active')";
    const params = [];
    if (args.search) {
      query += ' AND (title LIKE ? OR description LIKE ? OR topics LIKE ?)';
      const like = `%${String(args.search).trim()}%`;
      params.push(like, like, like);
    }
    if (args.category && args.category !== 'All') {
      query += ' AND category = ?';
      params.push(String(args.category).trim());
    }
    query += ' ORDER BY id ASC';
    const [rows] = await db.query(query, params);
    return { courses: rows };
  }

  if (name === 'list_bootcamps') {
    const [rows] = await db.query("SELECT id, title, duration, seats, price, description, status FROM bootcamps WHERE status = 'Active' ORDER BY id ASC");
    return { bootcamps: rows };
  }

  if (name === 'get_academy_info') {
    const [rows] = await db.query("SELECT title, subtitle, content, mission, vision, stats_json FROM about_info WHERE section_key = 'main' LIMIT 1");
    return {
      institution: 'WeLearn Academy',
      affiliation: 'E-MAX INDIA (Branch Code: EMAX/EK91131)',
      certification: 'ISO 9001:2015 Certified Quality Standard',
      address: 'Top Floor, Mitra Market, Amtala, Bishnupur, South 24 Parganas, West Bengal 743503, India',
      phone: '+91 6291124527',
      whatsapp: '+91 8100492454',
      email: 'welearnacademyofficial@gmail.com',
      hours: 'Monday–Sunday, 9:00 AM – 9:00 PM IST',
      about: rows[0] || null,
    };
  }

  throw new Error(`Unknown tool: ${name}`);
}

export async function GET() {
  return NextResponse.json(
    {
      name: 'welearn-academy-mcp',
      version: '1.0.0',
      protocol: 'jsonrpc-2.0',
      capabilities: { tools: true, resources: false, prompts: false },
      tools: MCP_TOOLS,
    },
    {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
    }
  );
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } },
      { status: 400 }
    );
  }

  const id = body?.id ?? null;
  const method = body?.method;
  const params = body?.params || {};

  try {
    if (method === 'initialize') {
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2025-03-26',
          serverInfo: { name: 'welearn-academy-mcp', version: '1.0.0' },
          capabilities: { tools: {} },
        },
      });
    }

    if (method === 'tools/list') {
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: { tools: MCP_TOOLS },
      });
    }

    if (method === 'tools/call') {
      const toolName = String(params.name || '');
      const toolArgs = params.arguments && typeof params.arguments === 'object' ? params.arguments : {};
      const data = await executeTool(toolName, toolArgs);
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        },
      });
    }

    return NextResponse.json(
      { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } },
      { status: 404 }
    );
  } catch (error) {
    return NextResponse.json(
      { jsonrpc: '2.0', id, error: { code: -32000, message: error.message || 'Tool execution error' } },
      { status: 500 }
    );
  }
}
