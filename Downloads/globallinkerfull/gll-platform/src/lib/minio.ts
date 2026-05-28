import * as Minio from 'minio'

export const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT!,
  port: parseInt(process.env.MINIO_PORT!),
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY!,
  secretKey: process.env.MINIO_SECRET_KEY!,
})

export const BUCKETS = {
  AVATARS: process.env.MINIO_BUCKET_AVATARS!,
  CVS: process.env.MINIO_BUCKET_CVS!,
  LOGOS: process.env.MINIO_BUCKET_LOGOS!,
}

export async function uploadFile(bucket: string, objectName: string, buffer: Buffer, contentType: string) {
  await minioClient.putObject(bucket, objectName, buffer, buffer.length, { 'Content-Type': contentType })
  return `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}/${bucket}/${objectName}`
}
