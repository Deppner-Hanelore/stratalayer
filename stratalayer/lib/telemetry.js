import { gzipSync } from 'node:zlib';

const GZIP_OPTIONS = {
  level: 6,
};

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function compactStringValue(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function pruneValue(value) {
  if (Array.isArray(value)) {
    const items = value
      .map((entry) => pruneValue(entry))
      .filter((entry) => entry !== undefined);

    return items.length > 0 ? items : undefined;
  }

  if (isPlainObject(value)) {
    const entries = Object.entries(value);
    const compacted = {};

    for (const [key, entryValue] of entries) {
      const pruned = pruneValue(entryValue);

      if (pruned === undefined) {
        continue;
      }

      if (typeof pruned === 'string' && pruned.length === 0) {
        continue;
      }

      compacted[key] = pruned;
    }

    return Object.keys(compacted).length > 0 ? compacted : undefined;
  }

  if (typeof value === 'string') {
    const trimmed = compactStringValue(value);
    return trimmed.length > 0 ? trimmed : undefined;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }

  return undefined;
}

export function normalizeTelemetryStream(stream) {
  if (typeof stream === 'string') {
    try {
      const parsed = JSON.parse(stream);
      const pruned = pruneValue(parsed);
      return pruned === undefined ? '' : JSON.stringify(pruned);
    } catch {
      return compactStringValue(stream);
    }
  }

  const pruned = pruneValue(stream);
  return pruned === undefined ? '' : JSON.stringify(pruned);
}

export function buildCompressionResult({ rawBody, clientId, environment, telemetryStream }) {
  const normalizedStream = normalizeTelemetryStream(telemetryStream);
  const compressedSource = Buffer.from(normalizedStream, 'utf8');
  const startTime = process.hrtime();
  const compressedBuffer = gzipSync(compressedSource, GZIP_OPTIONS);
  const elapsed = process.hrtime(startTime);
  const latencyMs = elapsed[0] * 1000 + elapsed[1] / 1e6;
  const originalBytes = Buffer.byteLength(rawBody, 'utf8');
  const optimizedBytes = compressedBuffer.byteLength;
  const reductionPercentage =
    originalBytes > 0
      ? ((originalBytes - optimizedBytes) / originalBytes) * 100
      : 0;
  const compressionRatio = optimizedBytes > 0 ? originalBytes / optimizedBytes : 0;

  return {
    status: 'synchronized',
    client_id: clientId,
    environment,
    metrics: {
      original_bytes: originalBytes,
      optimized_bytes: optimizedBytes,
      data_reduction_percentage: `${reductionPercentage.toFixed(2)}%`,
      egress_compression_ratio: `${compressionRatio.toFixed(1)}x`,
      edge_latency_ms: latencyMs.toFixed(2),
    },
  };
}
