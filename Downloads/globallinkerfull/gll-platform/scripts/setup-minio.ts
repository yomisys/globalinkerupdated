import * as Minio from 'minio'

const client = new Minio.Client({
  endPoint: 'localhost', port: parseInt(process.env.MINIO_PORT ?? '9010'), useSSL: false,
  accessKey: 'gll_minio_admin', secretKey: 'gll_minio_secret_2025',
})

async function setup() {
  for (const bucket of ['gll-avatars', 'gll-cvs', 'gll-logos']) {
    if (!(await client.bucketExists(bucket))) await client.makeBucket(bucket)
    if (bucket !== 'gll-cvs') {
      await client.setBucketPolicy(bucket, JSON.stringify({
        Version: '2012-10-17',
        Statement: [{ Effect: 'Allow', Principal: { AWS: ['*'] },
          Action: ['s3:GetObject'], Resource: [`arn:aws:s3:::${bucket}/*`] }],
      }))
    }
    console.log('Ready:', bucket)
  }
}

setup().catch(console.error)
