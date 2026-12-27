const http = require('node:http');

const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

/**
 * In development, passes /api on to the API running on this machine (`npm run dev` in
 * icc-subs-api). Deployed, both are on one host, so the app always calls its own host.
 */
const API = { host: '127.0.0.1', port: 8787 };

config.server.enhanceMiddleware = (metro) => (request, response, next) => {
  if (!request.url.startsWith('/api/')) return metro(request, response, next);
  const { url: path, method, headers } = request;
  const forwarded = http.request({ ...API, path, method, headers }, (reply) => {
    response.writeHead(reply.statusCode, reply.headers);
    reply.pipe(response);
  });
  forwarded.on('error', () => {
    response.writeHead(502, { 'Content-Type': 'application/problem+json' });
    response.end(JSON.stringify({ title: 'The API is not running on this machine', status: 502 }));
  });
  request.pipe(forwarded);
};

module.exports = config;
