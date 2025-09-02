const { BlobServiceClient } = require('@azure/storage-blob');

class AzureStorageService {
  constructor() {
    if (!process.env.AZURE_STORAGE_CONNECTION_STRING) {
      console.error('AZURE_STORAGE_CONNECTION_STRING is not set');
      throw new Error('Azure Storage connection string is required');
    }

    this.blobServiceClient = BlobServiceClient.fromConnectionString(
      process.env.AZURE_STORAGE_CONNECTION_STRING
    );
    this.containerName = process.env.AZURE_STORAGE_CONTAINER_NAME || 'videos';
    console.log(
      `Azure Storage initialized with container: ${this.containerName}`
    );
  }

  async uploadFile(file, fileName) {
    try {
      console.log('Azure Storage: Starting upload process');
      console.log('Container name:', this.containerName);
      console.log('File name:', fileName);

      if (!process.env.AZURE_STORAGE_CONNECTION_STRING) {
        throw new Error('Azure Storage connection string not found');
      }

      const containerClient = this.blobServiceClient.getContainerClient(
        this.containerName
      );

      // Ensure container exists
      console.log('Azure Storage: Creating/checking container');
      const createResponse = await containerClient.createIfNotExists({
        access: 'blob',
      });

      if (createResponse.succeeded) {
        console.log('Azure Storage: Container created successfully');
        console.log(
          'Azure Storage: Setting container access policy to public blob access'
        );
        await containerClient.setAccessPolicy('blob');
      } else {
        console.log('Azure Storage: Container already exists');
        // Check and ensure public access for existing container
        try {
          console.log(
            'Azure Storage: Ensuring existing container has public blob access'
          );
          await containerClient.setAccessPolicy('blob');
        } catch (accessError) {
          console.log(
            'Azure Storage: Could not set access policy (may already be set):',
            accessError.message
          );
        }
      }

      // Verify container exists
      const exists = await containerClient.exists();
      console.log('Azure Storage: Container exists:', exists);

      const blockBlobClient = containerClient.getBlockBlobClient(fileName);

      console.log('Azure Storage: Uploading file data');
      const uploadResponse = await blockBlobClient.uploadData(file.buffer, {
        blobHTTPHeaders: {
          blobContentType: file.mimetype,
        },
      });

      console.log('Azure Storage: Upload completed successfully');

      // Verify the blob was uploaded
      const blobExists = await blockBlobClient.exists();
      console.log('Azure Storage: Blob exists after upload:', blobExists);

      if (!blobExists) {
        throw new Error(
          'File upload verification failed - blob does not exist'
        );
      }

      return {
        url: blockBlobClient.url,
        uploadResponse,
      };
    } catch (error) {
      console.error('Error uploading to Azure Blob Storage:', error);
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        statusCode: error.statusCode,
      });
      throw new Error(`Azure Storage upload failed: ${error.message}`);
    }
  }

  async deleteFile(fileName) {
    try {
      const containerClient = this.blobServiceClient.getContainerClient(
        this.containerName
      );
      const blockBlobClient = containerClient.getBlockBlobClient(fileName);

      await blockBlobClient.delete();
      return true;
    } catch (error) {
      console.error('Error deleting from Azure Blob Storage:', error);
      throw error;
    }
  }

  generateFileName(originalName, userId) {
    const timestamp = Date.now();
    const extension = originalName.split('.').pop();
    return `${userId}_${timestamp}.${extension}`;
  }

  async testConnection() {
    try {
      console.log('Testing Azure Storage connection...');
      const containerClient = this.blobServiceClient.getContainerClient(
        this.containerName
      );

      // Try to create container
      const createResponse = await containerClient.createIfNotExists({
        access: 'blob',
      });

      console.log('Container creation response:', createResponse);

      // Check if container exists
      const exists = await containerClient.exists();
      console.log('Container exists:', exists);

      return { success: true, containerExists: exists };
    } catch (error) {
      console.error('Azure Storage connection test failed:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = new AzureStorageService();
