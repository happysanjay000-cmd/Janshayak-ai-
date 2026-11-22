import geminiHandler from '../../api/gemini.js';

export default async (req, context) => {
  const headersObj = {};
  req.headers.forEach((value, key) => {
    headersObj[key.toLowerCase()] = value;
  });

  if (!headersObj['x-forwarded-for'] && context?.ip) {
    headersObj['x-forwarded-for'] = context.ip;
  }

  let rawBody = '';
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    try {
      rawBody = await req.text();
    } catch {
      return new Response(
        JSON.stringify({
          ok: false,
          errorCode: 'INVALID_BODY',
          message: 'Unable to read request body.',
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }
  }

  if (rawBody.length > 32768) {
    return new Response(
      JSON.stringify({
        ok: false,
        errorCode: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload exceeds the 32KB limit.',
      }),
      {
        status: 413,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  const mockReq = {
    method: req.method,
    headers: headersObj,
    body: rawBody || undefined,
    ip: context?.ip || 'unknown',
    socket: { remoteAddress: context?.ip || 'unknown' },
  };

  let statusCode = 200;
  const responseHeaders = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
  });
  let responseBody = '';

  const mockRes = {
    setHeader(name, value) {
      responseHeaders.set(name, String(value));
    },
    status(code) {
      statusCode = code;
      return mockRes;
    },
    json(payload) {
      responseBody = JSON.stringify(payload);
      return mockRes;
    },
    send(payload) {
      responseBody = typeof payload === 'string' ? payload : JSON.stringify(payload);
      return mockRes;
    },
  };

  await geminiHandler(mockReq, mockRes);

  return new Response(responseBody, {
    status: statusCode,
    headers: responseHeaders,
  });
};
