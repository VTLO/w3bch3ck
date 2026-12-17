// Entry point of the w3bch3ck server embedded in the Android app (Node.js 18 via nodejs-mobile).
// The native plugin sets PORT, TMPDIR, HOME and W3B_DNS_SERVERS before starting Node.
const dns = require('dns');
const path = require('path');

process.env.PORT = process.env.PORT || '38517';
process.env.HOST = '127.0.0.1'; // reachable from the app only, never from the network
process.env.DISABLE_GUI = 'true'; // the UI is served by the app's WebView
process.env.API_CORS_ORIGIN = '*';
process.env.W3B_PLATFORM = 'android';
process.chdir(__dirname);

// Android has no /etc/resolv.conf: use the device's DNS servers, then public resolvers as fallback.
const servers = (process.env.W3B_DNS_SERVERS || '').split(',').map(s => s.trim()).filter(Boolean);
try {
  dns.setServers([...new Set([...servers, '1.1.1.1', '8.8.8.8', '9.9.9.9'])]);
} catch (e) {
  console.error('DNS setup failed:', e.message);
}

process.on('uncaughtException', e => console.error('Uncaught:', e && e.stack || e));
process.on('unhandledRejection', e => console.error('Unhandled rejection:', e && e.stack || e));

require(path.join(__dirname, 'server.js'));
