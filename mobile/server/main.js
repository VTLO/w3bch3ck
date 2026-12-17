// Entry point of the w3bch3ck server embedded in the Android app (Node.js 18 via nodejs-mobile).
// The native plugin sets PORT, TMPDIR, HOME and W3B_DNS_SERVERS before starting Node.
const dns = require('dns');
const path = require('path');
const util = require('util');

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

// Host names normally resolve through Android's system resolver (getaddrinfo -> netd). If it fails
// (no network service bound to the process, restricted profile, ...), retry with Node's own DNS
// client against the servers above, so every check still reaches its target.
const RETRY = new Set(['ENOTFOUND', 'EAI_AGAIN', 'EAI_FAIL', 'EAI_NODATA', 'ESERVFAIL']);
const systemLookup = dns.lookup;
const resolveBoth = (host, family, cb) => {
  const out = [];
  const tryV6 = () => (family === 4 ? done() : dns.resolve6(host, (e, a) => { if (!e) a.forEach(x => out.push({ address: x, family: 6 })); done(); }));
  const done = () => cb(out.length ? null : Object.assign(new Error(`getaddrinfo ENOTFOUND ${host}`), { code: 'ENOTFOUND', hostname: host }), out);
  if (family === 6) return tryV6();
  dns.resolve4(host, (e, a) => { if (!e) a.forEach(x => out.push({ address: x, family: 4 })); tryV6(); });
};
dns.lookup = function lookup(host, options, callback) {
  if (typeof options === 'function') { callback = options; options = {}; }
  const opts = typeof options === 'number' ? { family: options } : (options || {});
  return systemLookup.call(dns, host, options, (err, address, family) => {
    if (!err || !RETRY.has(err.code) || !host) return callback(err, address, family);
    resolveBoth(host, Number(opts.family) || 0, (e, list) => {
      if (e) return callback(err);
      if (opts.all) return callback(null, list);
      callback(null, list[0].address, list[0].family);
    });
  });
};
// Keep util.promisify(dns.lookup) resolving to { address, family } like the original.
dns.lookup[util.promisify.custom] = (host, options) => new Promise((resolve, reject) => {
  dns.lookup(host, options, (err, address, family) => {
    if (err) return reject(err);
    resolve(Array.isArray(address) ? address : { address, family });
  });
});

process.on('uncaughtException', e => console.error('Uncaught:', e && e.stack || e));
process.on('unhandledRejection', e => console.error('Unhandled rejection:', e && e.stack || e));

require(path.join(__dirname, 'server.js'));
