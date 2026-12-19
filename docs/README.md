# Documents

Uploaded documents (CVs, manuscripts, story images, portraits, resource files) are
stored here by default, under generated UUID names. The API serves them back
through an authorising route — this folder is never served directly.

## Switching to S3

Nothing in the application changes: the database stores a storage key, and the
storage driver resolves that key to either this folder or the bucket.

```dotenv
STORAGE_DRIVER=s3
S3_BUCKET=eaz-portal-documents
S3_REGION=eu-west-1
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...
# Optional: MinIO, Cloudflare R2, Backblaze B2 or any S3-compatible endpoint.
S3_ENDPOINT=
S3_FORCE_PATH_STYLE=false
S3_PREFIX=eaz/documents
```

Leave `STORAGE_DRIVER=local` (the default) to keep documents on disk. Point
`DOCS_DIR` at a volume outside the checkout in production, so a deployment does
not take member documents with it.

Files written before the switch stay where they were: copy this folder into the
bucket, keeping the file names, then flip the variable.
