const http = require('node:http');

const host = '127.0.0.1';
const proxyPort = 3000;
const backendPorts = [3001, 3002];
let nextBackend = 0;

const capacity = 5;
const tokensPerSecond = 1;
const buckets = new Map();

function pickBackend() {
  const port = backendPorts[nextBackend];
  nextBackend = (nextBackend + 1) % backendPorts.length;
  return port;
}

function isAllowed(clientId) {
  const now = performance.now();
  let bucket = buckets.get(clientId);

  if (!bucket) {
    bucket = { tokens: capacity, updatedAt: now };
    buckets.set(clientId, bucket);
  }

  const elapsedSeconds = (now - bucket.updatedAt) / 1000;
  bucket.tokens = Math.min(capacity, bucket.tokens + elapsedSeconds * tokensPerSecond);
  bucket.updatedAt = now;

  if (bucket.tokens < 1) {
    return false;
  }

  bucket.tokens -= 1;
  return true;
}

http.createServer((request, response) => {
  const clientId = request.socket.remoteAddress;

  if (!isAllowed(clientId)) {
    response.writeHead(429, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Too Many Requests');
    return;
  }

  const backendRequest = http.request({
    hostname: host,
    port: pickBackend(),
    method: request.method,
    path: request.url,
    headers: request.headers,
  }, (backendResponse) => {
    response.writeHead(backendResponse.statusCode, backendResponse.headers);
    backendResponse.pipe(response);
  });

  backendRequest.on('error', () => {
    response.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Backend unavailable');
  });

  request.pipe(backendRequest);
}).listen(proxyPort, host, () => {
  console.log('Proxy listening on http://' + host + ':' + proxyPort);
});
