import { NextResponse } from 'next/server';
import { buildCompressionResult } from '../../../../../lib/telemetry.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function methodNotAllowed() {
  return NextResponse.json(
    { error: 'Method Not Allowed' },
    {
      status: 405,
      headers: {
        Allow: 'POST',
      },
    },
  );
}

function unsupportedMediaType() {
  return NextResponse.json({ error: 'Content-Type must be application/json' }, { status: 415 });
}

function badRequest(message) {
  return NextResponse.json({ error: message }, { status: 400 });
}

function isJsonContentType(contentType) {
  return contentType.includes('application/json');
}

function validatePayload(payload) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    return 'Request body must be a JSON object';
  }

  const { client_id: clientId, environment, timestamp, telemetry_stream: telemetryStream } = payload;

  if (typeof clientId !== 'string' || clientId.trim().length === 0) {
    return 'client_id is required and must be a string';
  }

  if (typeof environment !== 'string' || environment.trim().length === 0) {
    return 'environment is required and must be a string';
  }

  if (typeof timestamp !== 'string' || timestamp.trim().length === 0) {
    return 'timestamp is required and must be a string';
  }

  const telemetryIsValid =
    typeof telemetryStream === 'string' ||
    (telemetryStream !== null && typeof telemetryStream === 'object');

  if (!telemetryIsValid) {
    return 'telemetry_stream is required and must be a string or object';
  }

  return '';
}

export async function POST(request) {
  const contentType = request.headers.get('content-type') || '';

  if (!isJsonContentType(contentType)) {
    return unsupportedMediaType();
  }

  const rawBody = await request.text();
  let payload;

  try {
    payload = rawBody.length > 0 ? JSON.parse(rawBody) : null;
  } catch {
    return badRequest('Request body must be valid JSON');
  }

  const validationMessage = validatePayload(payload);
  if (validationMessage) {
    return badRequest(validationMessage);
  }

  const responseBody = buildCompressionResult({
    rawBody,
    clientId: payload.client_id,
    environment: payload.environment,
    telemetryStream: payload.telemetry_stream,
  });

  return NextResponse.json(responseBody, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

export async function GET() {
  return methodNotAllowed();
}

export async function PUT() {
  return methodNotAllowed();
}

export async function PATCH() {
  return methodNotAllowed();
}

export async function DELETE() {
  return methodNotAllowed();
}

export async function HEAD() {
  return methodNotAllowed();
}

export async function OPTIONS() {
  return methodNotAllowed();
}
