import express from 'express';
import ROLES_LIST from '../config/roles_list.js';
import verifyRoles from '../middleware/verifyRoles.js';
import { attachmentsUpload } from '../middleware/uploadAttachments.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from '../config/dbConn.js';
import { BlobServiceClient } from '@azure/storage-blob';
import dotenv from 'dotenv';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
const containerName = process.env.AZURE_STORAGE_ATTACHMENTS;

const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
const containerClient = blobServiceClient.getContainerClient(containerName);

const attachmentRoutes = express.Router();

// Initialize container on server start
(async () => {
    try {
        await containerClient.createIfNotExists();
        console.log(`Azure container "${containerName}" initialized`);
    } catch (error) {
        console.error('Azure container initialization error:', error);
    }
})();

attachmentRoutes.route("/attachments").post(
    verifyRoles(ROLES_LIST.Admin),
    attachmentsUpload,
    async (req, res) => {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ message: 'No files uploaded' });
            }

            // Upload files to Azure
            const uploadPromises = req.files.map(async (file) => {
                const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
                const blockBlobClient = containerClient.getBlockBlobClient(uniqueName);

                await blockBlobClient.uploadData(file.buffer, {
                    blobHTTPHeaders: { blobContentType: file.mimetype }
                });

                return {
                    url: blockBlobClient.url,
                    name: uniqueName,

                };
            });

            const attachments = await Promise.all(uploadPromises);
            res.status(201).json(attachments);
        } catch (error) {
            console.error('Azure upload error:', error);
            res.status(500).json({ message: 'File upload failed', error: error.message });
        }
    }
);

attachmentRoutes.route("/attachments/:filename")
    .delete(verifyRoles(ROLES_LIST.Admin), async (req, res) => {
        try {
            const { filename } = req.params;

            // Delete from Azure
            const blockBlobClient = containerClient.getBlockBlobClient(filename);
            await blockBlobClient.delete();

            // Delete from database
            await db.attachments.deleteMany({
                where: {
                    url: { contains: filename }
                }
            });

            res.status(200).json({ message: 'File deleted successfully' });
        } catch (error) {
            console.error('Azure delete error:', error);
            res.status(500).json({ message: 'Delete failed', error: error.message });
        }
    });




export default attachmentRoutes;