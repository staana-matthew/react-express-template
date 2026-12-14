import { HeadBucketCommand, S3Client } from '@aws-sdk/client-s3';

export async function checkObjectStorage(): Promise<void> {
  const client = new S3Client({
    endpoint: requiredEnv('AWS_ENDPOINT_URL_S3'),
    region: requiredEnv('AWS_REGION'),
    credentials: {
      accessKeyId: requiredEnv('AWS_ACCESS_KEY_ID'),
      secretAccessKey: requiredEnv('AWS_SECRET_ACCESS_KEY'),
    },
    forcePathStyle: true,
  });

  try {
    await client.send(
      new HeadBucketCommand({ Bucket: requiredEnv('NEON_STORAGE_BUCKET') })
    );
  } finally {
    client.destroy();
  }
}

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing object storage configuration: ${name}`);
  }
  return value;
}
