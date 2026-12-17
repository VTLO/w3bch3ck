// Tests for the self-contained WHOIS client (no network needed): node tests/whois.test.js
const assert = require('assert');
const net = require('net');
const w = require('../api/whois.js');

const IANA = { com: 'refer:        whois.verisign-grs.com\n', de: 'refer: whois.denic.de\n', xyz: 'domain: XYZ\n' };
const SERVERS = {
  'whois.verisign-grs.com': q => q === 'domain github.com'
    ? '   Domain Name: GITHUB.COM\r\n   Registry Domain ID: 1264983250_DOMAIN_COM-VRSN\r\n   Registrar WHOIS Server: whois.markmonitor.com\r\n   Registrar URL: http://www.markmonitor.com\r\n   Updated Date: 2024-09-07T09:16:32Z\r\n   Creation Date: 2007-10-09T18:20:50Z\r\n   Registry Expiry Date: 2026-10-09T18:20:50Z\r\n   Registrar: MarkMonitor Inc.\r\n   Registrar IANA ID: 292\r\n   Domain Status: clientDeleteProhibited https://icann.org/epp#clientDeleteProhibited\r\n   Domain Status: clientTransferProhibited https://icann.org/epp#clientTransferProhibited\r\n   Name Server: DNS1.P08.NSONE.NET\r\n   Name Server: DNS2.P08.NSONE.NET\r\n   DNSSEC: unsigned\r\n>>> Last update of whois database: 2026-12-17T04:00:00Z <<<\r\n'
    : q === 'domain nope-404.com' ? 'No match for "NOPE-404.COM".\r\n' : '',
  'whois.markmonitor.com': () => 'Domain Name: github.com\nRegistrant Organization: GitHub, Inc.\nRegistrant Country: US\n',
  'whois.denic.de': q => q === '-T dn,ace example.de' ? 'Domain: example.de\nNserver: a.iana-servers.net\nStatus: connect\nChanged: 2018-03-12T21:44:25+01:00\n' : '',
};
const calls = [];
const query = async (host, q) => { calls.push([host, q]); if (host === 'whois.iana.org') return IANA[q] || ''; return SERVERS[host](q); };

(async () => {
  const r = await w.lookup('github.com', query);
  assert.equal(r.registryServer, 'whois.verisign-grs.com');
  assert.equal(r.registryData.Domain_Name, 'GITHUB.COM');
  assert.equal(r.registryData.Registrar, 'MarkMonitor Inc.');
  assert.equal(r.registryData.Name_Server, 'DNS1.P08.NSONE.NET, DNS2.P08.NSONE.NET');
  assert.ok(r.registryData.Domain_Status.includes('clientTransferProhibited'));
  assert.ok(!('Last_update_of_whois_database' in r.registryData), '>>> line skipped');
  assert.equal(r.registrarServer, 'whois.markmonitor.com');
  assert.equal(r.registrarData.Registrant_Organization, 'GitHub, Inc.');
  // IANA answer cached: second .com lookup does not query IANA again
  calls.length = 0;
  const nf = await w.lookup('nope-404.com', query);
  assert.ok(nf.error.includes('No registration found'));
  assert.ok(!calls.some(c => c[0] === 'whois.iana.org'), 'TLD server cached');
  const de = await w.lookup('example.de', query);
  assert.equal(de.registryData.Nserver, 'a.iana-servers.net');
  assert.equal(de.registrarServer, null);
  const xyz = await w.lookup('foo.xyz', query);
  assert.ok(xyz.error.includes('No public WHOIS server'));
  console.log('lookup flow: ok');

  // Real TCP round-trip against a local WHOIS-style server
  const srv = net.createServer(s => s.on('data', d => { s.end(`Domain Name: ${d.toString().trim()}\r\nRegistrar: Test\r\n`); }));
  await new Promise(r => srv.listen(4343, r));
  const raw = await w.queryServer('127.0.0.1', 'example.com', 4343);
  assert.deepEqual(w.parseWhois(raw), { Domain_Name: 'example.com', Registrar: 'Test' });
  // Timeout path: server that never answers
  const slow = net.createServer(() => {}); await new Promise(r => slow.listen(4344, r));
  const t0 = Date.now(); await assert.rejects(w.queryServer('127.0.0.1', 'x', 4344), /timed out/); console.log('timeout after', Date.now() - t0, 'ms');
  srv.close(); slow.close();
  console.log('tcp client: ok');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
