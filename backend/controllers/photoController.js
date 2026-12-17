import { unlink } from 'node:fs/promises';
import PhotoModel from '../models/photoModel.js';

async function removeUploadedFile(file) {
  if (!file) return;

  try {
    await unlink(file.path);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error('Error removing uploaded photo:', error);
    }
  }
}

const PhotoController = {
  async getAll(req, res) {
    try {
      const photos = await PhotoModel.getAll();
      res.json(photos);
    } catch (error) {
      console.error('Error fetching photos:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  async create(req, res) {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';

    if (!title || !req.file) {
      await removeUploadedFile(req.file);
      return res.status(400).json({
        error: 'A title and an image file are required',
      });
    }

    const description = typeof req.body.description === 'string'
      ? req.body.description.trim()
      : null;

    try {
      const photo = await PhotoModel.create({
        userId: req.user.id,
        title,
        description: description || null,
        imagePath: `/uploads/${req.file.filename}`,
      });
      res.status(201).json(photo);
    } catch (error) {
      await removeUploadedFile(req.file);
      console.error('Error creating photo:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
};

export default PhotoController;
