# w3bch3ck

All-in-one OSINT tool for analysing any website: DNS records, SSL chain, headers, cookies, open ports, tech stack, security config, carbon footprint, and more.

Maintained by [VTLO](https://github.com/VTLO).

## Getting started

```bash
git clone https://github.com/VTLO/w3bch3ck.git
cd w3bch3ck
yarn install
yarn build
yarn serve        # http://localhost:3000
```

Or with Docker:

```bash
docker compose up -d
```

## Configuration

Copy `.env.example` to `.env` and fill in any optional API keys
(Google Cloud, Shodan, WhoAPI, SecurityTrails, BuiltWith, URLScan, Tranco, Cloudmersive).
Every key is optional; checks that need a missing key are skipped.

Other settings: `PORT`, `CHROME_PATH`, `DISABLE_GUI`, `API_TIMEOUT_LIMIT`,
`API_CORS_ORIGIN`, `API_ENABLE_RATE_LIMIT`, `REACT_APP_API_ENDPOINT`,
and `REACT_APP_SENTRY_DSN` (optional error reporting, off when unset).

## License

MIT, see [LICENSE](LICENSE). Based on the MIT-licensed Web-Check project.
