const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function sanitizeTtsText(raw) {
  return String(raw || '')
    .replace(/\{([^|{}]+)\|[^|{}]+\}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
}

async function fetchUpstreamTts(lang, text, client) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=${client}&tl=${encodeURIComponent(lang)}&q=${encodeURIComponent(text)}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Referer: 'https://translate.google.com/',
      },
    });
    if (!res.ok) return { ok: false, status: res.status };
    const arrayBuf = await res.arrayBuffer();
    if (!arrayBuf || arrayBuf.byteLength < 64) return { ok: false, status: 502 };
    return { ok: true, base64: Buffer.from(arrayBuf).toString('base64') };
  } finally {
    clearTimeout(timer);
  }
}

exports.handler = async function (event) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' };
  }

  const params = event.queryStringParameters || {};
  const text = sanitizeTtsText(params.text);
  const rawLang = (params.lang || 'ja').trim().toLowerCase();
  const allowedLangs = { ja: 'ja', 'ja-jp': 'ja', vi: 'vi', 'vi-vn': 'vi', en: 'en', 'en-us': 'en' };
  const lang = allowedLangs[rawLang] || 'ja';

  if (!text) {
    return {
      statusCode: 400,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Missing text parameter' }),
    };
  }

  try {
    let result = await fetchUpstreamTts(lang, text, 'gtx');
    if (!result.ok) {
      result = await fetchUpstreamTts(lang, text, 'tw-ob');
    }
    if (!result.ok) {
      return {
        statusCode: 502,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: `Upstream TTS failed (${result.status})` }),
      };
    }

    return {
      statusCode: 200,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=604800, immutable',
      },
      body: result.base64,
      isBase64Encoded: true,
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: String(err && err.message ? err.message : err) }),
    };
  }
};
