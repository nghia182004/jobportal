// routes/uploadRoutes.js
import express from 'express';
import { uploadMiddleware } from '../middleware/upload.js';
import verifyRoles from '../middleware/verifyRoles.js';
import ROLES_LIST from '../config/roles_list.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { db } from '../config/dbConn.js';
import { BlobServiceClient } from "@azure/storage-blob";
import dotenv from "dotenv";
dotenv.config();

// Add these for __dirname equivalent
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);

const containers = {
    uploads: process.env.AZURE_STORAGE_UPLOADS,
};

const getContainerClient = async (containerName) => {
    const containerClient = blobServiceClient.getContainerClient(containerName);
    await containerClient.createIfNotExists();
    return containerClient;
};

const uploadRouter = express.Router();

// Upload endpoint
uploadRouter.route('/upload').post(verifyRoles(ROLES_LIST.Admin), uploadMiddleware, async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const containerName = containers.uploads;
        const containerClient = await getContainerClient(containerName);

        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const blobName = `${uniqueSuffix}${path.extname(req.file.originalname)}`;

        const blockBlobClient = containerClient.getBlockBlobClient(blobName);
        await blockBlobClient.uploadData(req.file.buffer, {
            blobHTTPHeaders: { blobContentType: req.file.mimetype }
        });

        res.status(200).json({ url: blockBlobClient.url });
    } catch (err) {
        console.error('Azure upload error:', err);
        res.status(500).json({ message: 'Server error during upload' });
    }
});

// Delete endpoint
uploadRouter.route('/upload/:blobName')
    .delete(verifyRoles(ROLES_LIST.Admin), async (req, res) => {
        try {
            const { blobName } = req.params;
            const { model, field } = req.query;

            // Validate inputs
            const validModels = {
                Job: ['imageUrl'],
                Company: ['logo', 'coverImage']
            };

            if (!validModels[model] || !validModels[model].includes(field)) {
                return res.status(400).json({ message: 'Invalid model or field' });
            }

            // Delete from Azure
            const containerClient = await getContainerClient(containers.uploads);
            const blockBlobClient = containerClient.getBlockBlobClient(blobName);
            await blockBlobClient.delete();

            // Update database
            await db[model].updateMany({
                where: { [field]: { contains: blobName } },
                data: { [field]: null }
            });

            res.status(200).json({ message: 'Image deleted successfully' });
        } catch (error) {
            console.error('Delete error:', error);
            res.status(500).json({ message: 'Delete failed', error: error.message });
        }
    });

export default uploadRouter;