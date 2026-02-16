# Static Site on AWS (Pulumi TypeScript)

This example deploys a static website to Amazon S3 with public read access and uploads the local `www/` contents.

## Prerequisites
- Pulumi CLI
- Node.js 18+ and npm
- AWS credentials configured (env vars, shared config, or OIDC)

## Deploy
```bash
cd static-site-aws
npm install

pulumi stack init dev
pulumi config set aws:region us-west-2

pulumi preview
pulumi up
```

## View the site
```bash
pulumi stack output websiteUrl
```

## Update content
Edit files in `www/` and re-run:
```bash
pulumi up
```

## Tear down
```bash
pulumi destroy --yes
pulumi stack rm dev --yes
```
