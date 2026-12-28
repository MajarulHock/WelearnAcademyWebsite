import { NextResponse } from 'next/server';

const disabled = () =>
  NextResponse.json(
    { success: false, error: 'Database initialization/reset is disabled for security.' },
    { status: 403 }
  );

export async function GET() { return disabled(); }
export async function POST() { return disabled(); }
