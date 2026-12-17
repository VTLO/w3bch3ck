/*
 * Self-contained WHOIS lookup (RFC 3912, TCP port 43) — no third-party API.
 * 1. Ask IANA which registry serves the domain's TLD (cached per TLD).
 * 2. Query that registry.
 * 3. For "thin" registries (e.g. .com/.net), follow the registrar referral
 *    to get the registrar's fuller record.
 */
const net = require('net');
const psl = require('psl');
const middleware = require('./_common/middleware');

const IANA_SERVER = 'whois.iana.org';
const WHOIS_PORT = Number(process.env.WHOIS_PORT) || 43;
const QUERY_TIMEOUT = 10000;
const MAX_RESPONSE = 256 * 1024;
const tldServers = new Map();

const NOT_FOUND = [/no match for/i, /^\s*not found/im, /no data found/i, /domain not found/i, /no entries found/i,
  /^status:\s*(free|available)/im, /is available for registration/i, /no object found/i, /object does not exist/i];

/** Send one WHOIS query and resolve with the raw text response. */
const queryServer = (host, query, port = WHOIS_PORT) => new Promise((resolve, reject) => {
  let data = '';
  const socket = net.createConnection({ host, port });
  socket.setEncoding('utf8');
  socket.setTimeout(QUERY_TIMEOUT, () => socket.destroy(new Error(`WHOIS server ${host} timed out`)));
  socket.on('connect', () => socket.write(`${query}\r\n`));
  socket.on('data', chunk => {
    data += chunk;
    if (data.length > MAX_RESPONSE) socket.destroy();
  });
  socket.on('close', () => resolve(data));
  socket.on('error', reject);
});

/** Some registries need a specific query syntax. */
const formatQuery = (server, domain) => {
  if (server === 'whois.denic.de') return `-T dn,ace ${domain}`;
  if (server === 'whois.verisign-grs.com') return `domain ${domain}`;
  return domain;
};

/** Turn "Key: value" lines into { Key_Name: value }; repeated keys are joined. */
const parseWhois = (text) => {
  const parsed = {};
  text.split(/\r?\n/).forEach(line => {
    if (/^\s*(%|#|>>>|--)/.test(line)) return;
    const i = line.indexOf(':');
    if (i < 1) return;
    const key = line.slice(0, i).trim().replace(/\W+/g, '_').replace(/^_|_$/g, '');
    const value = line.slice(i + 1).trim();
    if (!key || !value || /^https?$/i.test(key)) return;
    if (!parsed[key]) parsed[key] = value;
    else if (!parsed[key].split(', ').includes(value)) parsed[key] += `, ${value}`;
  });
  return parsed;
};

const isNotFound = text => NOT_FOUND.some(re => re.test(text));

/** Find the registry WHOIS server for a TLD via IANA. */
const registryFor = async (tld, query) => {
  if (tldServers.has(tld)) return tldServers.get(tld);
  const text = await query(IANA_SERVER, tld);
  const m = text.match(/^\s*(?:refer|whois):\s*(\S+)/im);
  const server = m ? m[1].toLowerCase() : null;
  if (server) tldServers.set(tld, server);
  return server;
};

const lookup = async (domain, query = queryServer) => {
  const tld = domain.split('.').pop();
  const registryServer = await registryFor(tld, query);
  if (!registryServer) {
    return { error: `No public WHOIS server is listed for .${tld} domains` };
  }

  const registryRaw = await query(registryServer, formatQuery(registryServer, domain));
  if (!registryRaw.trim()) return { error: `Empty response from ${registryServer}` };
  if (isNotFound(registryRaw)) return { error: `No registration found for ${domain} (${registryServer})` };
  const registryData = parseWhois(registryRaw);

  // Follow the registrar referral when the registry points elsewhere (best effort).
  let registrarServer = (registryData.Registrar_WHOIS_Server || registryData.Whois_Server || '')
    .replace(/^(whois|rwhois):\/\//i, '').replace(/[/:].*$/, '').toLowerCase();
  let registrarData = null;
  if (registrarServer && registrarServer !== registryServer && /^[a-z0-9.-]+\.[a-z]{2,}$/.test(registrarServer)) {
    try {
      const registrarRaw = await query(registrarServer, domain);
      if (registrarRaw.trim() && !isNotFound(registrarRaw)) registrarData = parseWhois(registrarRaw);
    } catch (e) { /* the registry record is enough */ }
  } else {
    registrarServer = null;
  }

  return { domain, registryServer, registryData, registrarServer, registrarData };
};

const handler = async (url) => {
  if (!url.startsWith('http://') && !url.startsWith('https://')) url = `http://${url}`;
  let domain;
  try {
    domain = psl.parse(new URL(url).hostname).domain;
  } catch (error) {
    throw new Error(`Unable to parse URL: ${error}`);
  }
  if (!domain) throw new Error('Not a registrable domain name');
  return lookup(domain.toLowerCase());
};

module.exports = middleware(handler);
module.exports.handler = middleware(handler);
module.exports.lookup = lookup;
module.exports.parseWhois = parseWhois;
module.exports.queryServer = queryServer;
