# AWS Static Website (Pulumi + TypeScript)

This Pulumi program provisions an S3-backed static website with public read access and uploads the site files from `www/`.

## Prerequisites

- Pulumi CLI (>= v3)
- Node.js (>= 18)
- AWS credentials configured (for example, via `aws configure` or environment variables)

## Getting Started

1. Install dependencies:

   ```bash
   cd aws-static-website
   npm install
   ```

2. Create and select a stack:

   ```bash
   pulumi stack init dev
   ```

3. (Optional) Set the AWS region:

   ```bash
   pulumi config set aws:region us-east-1
   ```

4. Preview and deploy:

   ```bash
   pulumi preview
   pulumi up
   ```

5. After deployment, view the website URL output:

   ```bash
   pulumi stack output websiteUrl
   ```

6. Update the HTML in `www/` and run `pulumi up` again to publish changes.

## Project Layout

- `Pulumi.yaml` — Pulumi project metadata
- `index.ts` — Pulumi program (S3 bucket + website config + uploads)
- `www/` — Static site content
- `package.json` — Node.js dependencies
- `tsconfig.json` — TypeScript compiler options

## Destroy

```bash
pulumi destroy --yes
pulumi stack rm dev --yes
```
