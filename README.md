# PublicPress website

The website at [publicpress.co.uk](https://publicpress.co.uk). PublicPress is branchLeft's platform for independent and local journalism in the UK: managed technical solutions for independent newsrooms, from a company that exists to support them. This site explains it and lets people register their interest.

## Run and test

Use the Node version in `.nvmrc` and pnpm.

```sh
pnpm install
pnpm dev            # http://localhost:5173
pnpm typecheck
pnpm lint
pnpm test:unit --run --coverage
pnpm exec playwright install chromium
pnpm test:e2e
```

Copy `.env.example` to `.env` to send the register form's mail; the end-to-end tests stub it.

## Contributing

See [the contribution guide](https://github.com/branchLeft/.github/blob/main/CONTRIBUTING.md). Report a security problem privately, as the [security policy](https://github.com/branchLeft/.github/blob/main/SECURITY.md) describes; do not open a public issue.

[PolyForm Shield 1.0.0](LICENSE): source-available, not open source. The images, video and other media, and the PublicPress and branchLeft names and brand, are not part of that grant; see [NOTICE.md](NOTICE.md).
