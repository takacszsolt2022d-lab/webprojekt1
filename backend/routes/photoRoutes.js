import express from 'express';
import PhotoController from '../controllers/photoController.js';
import { requireAuth } from '../controllers/userController.js';
import { uploadPhoto } from '../middlewares/photoUpload.js';

const router = express.Router();

router.get('/', PhotoController.getAll);
router.post('/', requireAuth, uploadPhoto, PhotoController.create);

export default router;
