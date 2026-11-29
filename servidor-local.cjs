const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const page = path.join(__dirname, 'index.html');
http.createServer((req, res) => {
  if (new URL(req.url, 'http://localhost').pathname !== '/') {
    res.writeHead(404).end('No encontrado');
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  fs.createReadStream(page).pipe(res);
}).listen(Number(process.env.COZYROOM_PORT || 8080), '127.0.0.1', () => console.log('Servidor local de CozyRoom iniciado'));
