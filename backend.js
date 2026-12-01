const http = require('node:http');

const backendId = process.argv[2];
if (backendId !== '1' && backendId !== '2') {
  console.error('Usage: node backend.js 1   or   node backend.js 2');
  process.exit(1);
}

const host = '127.0.0.1';
const port = 3000 + Number(backendId);

http.createServer((request, response) => {
  response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end('Backend ' + backendId);
}).listen(port, host, () => {
  console.log('Backend ' + backendId + ' listening on http://' + host + ':' + port);
});
