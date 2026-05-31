const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
const endpoint = `${baseUrl}/api/v1/telemetry/compress`;

const payload = {
  client_id: 'client-uuid-token',
  environment: 'production',
  timestamp: new Date().toISOString(),
  telemetry_stream: {
    service: 'edge-gateway',
    debug: true,
    debug: true,
    metrics: [
      {
        name: 'request_latency_ms',
        value: 42.882,
        metadata: {},
        metadata: {},
      },
      {
        name: 'egress_bytes',
        value: 18244,
        notes: '    repetitive whitespace      padding    ',
      },
    ],
    events: [{}, {}, { level: 'info', message: 'telemetry burst observed' }],
  },
};

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function run() {
  console.log(`Testing: ${endpoint}`);

  const postResponse = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const postBody = await postResponse.json();

  assert(postResponse.status === 200, `Expected POST 200, got ${postResponse.status}`);
  assert(postBody.status === 'synchronized', 'Expected synchronized status');
  assert(postBody.client_id === payload.client_id, 'client_id mismatch');
  assert(postBody.environment === payload.environment, 'environment mismatch');
  assert(typeof postBody.metrics?.original_bytes === 'number', 'original_bytes missing');
  assert(typeof postBody.metrics?.optimized_bytes === 'number', 'optimized_bytes missing');
  assert(
    typeof postBody.metrics?.data_reduction_percentage === 'string' &&
      postBody.metrics.data_reduction_percentage.endsWith('%'),
    'data_reduction_percentage format mismatch',
  );
  assert(
    typeof postBody.metrics?.egress_compression_ratio === 'string' &&
      postBody.metrics.egress_compression_ratio.endsWith('x'),
    'egress_compression_ratio format mismatch',
  );
  assert(
    typeof postBody.metrics?.edge_latency_ms === 'string',
    'edge_latency_ms format mismatch',
  );

  const getResponse = await fetch(endpoint);
  const getBody = await getResponse.json();

  assert(getResponse.status === 405, `Expected GET 405, got ${getResponse.status}`);
  assert(getBody.error === 'Method Not Allowed', 'Expected method not allowed error');

  console.log('POST response:');
  console.log(JSON.stringify(postBody, null, 2));
  console.log('GET response:');
  console.log(JSON.stringify(getBody, null, 2));
  console.log('All checks passed.');
}

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
