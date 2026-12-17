import pool from '../config/db.js';

const PhotoModel = {
  async getAll() {
    const [rows] = await pool.query(
      `SELECT photos.id, photos.user_id, photos.title, photos.description,
              photos.image_path, photos.created_at, users.name AS user_name
       FROM photos
       INNER JOIN users ON users.id = photos.user_id
       ORDER BY photos.created_at DESC`
    );
    return rows;
  },

  async create({ userId, title, description, imagePath }) {
    const [result] = await pool.query(
      'INSERT INTO photos (user_id, title, description, image_path) VALUES (?, ?, ?, ?)',
      [userId, title, description, imagePath]
    );
    const [rows] = await pool.query(
      `SELECT photos.id, photos.user_id, photos.title, photos.description,
              photos.image_path, photos.created_at, users.name AS user_name
       FROM photos
       INNER JOIN users ON users.id = photos.user_id
       WHERE photos.id = ?`,
      [result.insertId]
    );
    return rows[0];
  },
};

export default PhotoModel;
