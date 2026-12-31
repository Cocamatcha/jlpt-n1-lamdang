exports.handler = async function (event) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
  };
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }
  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      ok: true,
      service: 'lamdang-japanese-ecosystem',
      endpoints: ['/api/tts', '/api/health'],
      timestamp: new Date().toISOString(),
    }),
  };
};
