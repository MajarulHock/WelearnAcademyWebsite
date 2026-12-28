import { NextResponse } from 'next/server';

const disabled = () =>
  NextResponse.json(
    { success: false, error: 'Direct database queries are disabled for security.' },
    { status: 403 }
  );

export async function GET() { return disabled(); }
export async function POST() { return disabled(); }
