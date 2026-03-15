require('dotenv').config();

let blobEnabled = false;
let containerClient = null;

if (process.env.AZURE_STORAGE_CONNECTION_STRING && process.env.AZURE_STORAGE_CONTAINER) {
  try {
    const { BlobServiceClient } = require('@azure/storage-blob');
    const blobServiceClient = BlobServiceClient.fromConnectionString(
      process.env.AZURE_STORAGE_CONNECTION_STRING,
    );
    containerClient = blobServiceClient.getContainerClient(process.env.AZURE_STORAGE_CONTAINER);
    blobEnabled = true;
  } catch (error) {
    console.warn('Azure Blob support not available, falling back to local uploads.', error.message);
    blobEnabled = false;
    containerClient = null;
  }
}

async function uploadBufferToBlob(buffer, originalName, mimeType) {
  if (!blobEnabled || !containerClient) {
    throw new Error('Azure Blob Storage is not configured');
  }

  await containerClient.createIfNotExists({ access: 'blob' });
  const safeName = String(originalName || 'upload.bin').replace(/[^a-zA-Z0-9._-]/g, '_');
  const blobName = `${Date.now()}-${safeName}`;
  const blockBlobClient = containerClient.getBlockBlobClient(blobName);

  await blockBlobClient.uploadData(buffer, {
    blobHTTPHeaders: { blobContentType: mimeType || 'application/octet-stream' },
  });

  return blockBlobClient.url;
}

module.exports = { blobEnabled, uploadBufferToBlob };
