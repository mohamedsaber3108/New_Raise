// backend/src/services/s3.service.js
const { PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { s3Client } = require('../config/aws');
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const logger = require('../utils/logger');

const BUCKET = process.env.AWS_S3_BUCKET;

const uploadFile = async (file, folder = 'uploads', optimize = false) => {
  try {
    let buffer = file.buffer;
    let contentType = file.mimetype;

    if (optimize && file.mimetype.startsWith('image/')) {
      buffer = await sharp(file.buffer)
        .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 85 })
        .toBuffer();
      contentType = 'image/webp';
    }

    const ext = optimize && file.mimetype.startsWith('image/') ? 'webp' : path.extname(file.originalname).slice(1) || 'bin';
    const key = `${folder}/${uuidv4()}.${ext}`;

    await s3Client.send(new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      ACL: 'public-read',
    }));

    const url = `https://${BUCKET}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${key}`;
    return { url, key, size: buffer.length, type: contentType };
  } catch (err) {
    logger.error(`S3 upload error: ${err.message}`);
    throw err;
  }
};

const deleteFile = async (key) => {
  try {
    await s3Client.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
  } catch (err) {
    logger.error(`S3 delete error: ${err.message}`);
  }
};

const getPresignedUrl = async (key, expiresIn = 3600) => {
  const command = new GetObjectCommand({ Bucket: BUCKET, Key: key });
  return getSignedUrl(s3Client, command, { expiresIn });
};

module.exports = { uploadFile, deleteFile, getPresignedUrl };
