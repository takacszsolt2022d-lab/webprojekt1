import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import UserModel from '../models/usermodel.js';

const scrypt = promisify(scryptCallback);
const sessions = new Map();
const sessionCookie = 'webprojekt1_session';
const sessionDuration = 7 * 24 * 60 * 60 * 1000;

function publicUser(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt}$${key.toString('hex')}`;
}

async function verifyPassword(password, storedPassword) {
  if (!storedPassword?.startsWith('scrypt$')) {
    return { valid: password === storedPassword, needsUpgrade: true };
  }

  const [, salt, storedKey] = storedPassword.split('$');
  if (!salt || !storedKey || storedKey.length !== 128 || !/^[a-f\d]+$/i.test(storedKey)) {
    return { valid: false, needsUpgrade: false };
  }

  const key = await scrypt(password, salt, storedKey.length / 2);
  const expected = Buffer.from(storedKey, 'hex');
  return {
    valid: key.length === expected.length && timingSafeEqual(key, expected),
    needsUpgrade: false,
  };
}

function setSessionCookie(res, sessionId) {
  res.cookie(sessionCookie, sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: sessionDuration,
  });
}

export function requireAuth(req, res, next) {
  const sessionId = req.cookies?.[sessionCookie];
  const session = sessions.get(sessionId);

  if (!session || session.expiresAt <= Date.now()) {
    if (sessionId) sessions.delete(sessionId);
    return res.status(401).json({ error: 'Not authenticated' });
  }

  req.user = session.user;
  next();
}

const UserController = {
  async getAll(req, res) {
    try {
      const users = await UserModel.getAll();
      res.json(users.map(publicUser));
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  async getById(req, res) {
    const { id } = req.params;

    try {
      const user = await UserModel.getById(id);
      if (user) {
        res.json(publicUser(user));
      } else {
        res.status(404).json({ error: 'User not found' });
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  async create(req, res) {
    const { email, password, name, phone, profileimage, role } = req.body || {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!normalizedEmail || typeof name !== 'string' || !name.trim() ||
        typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        error: 'Name and email are required; password must be at least 8 characters',
      });
    }

    try {
      if (await UserModel.getByEmail(normalizedEmail)) {
        return res.status(409).json({ error: 'An account with this email already exists' });
      }

      const user = await UserModel.create({
        email: normalizedEmail,
        password: await hashPassword(password),
        name: name.trim(),
        phone: phone || null,
        profileimage: profileimage || null,
        role: role || '0',
      });

      res.status(201).json({ message: 'User created successfully', user: publicUser(user) });
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'An account with this email already exists' });
      }
      console.error('Error creating user:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  async login(req, res) {
    const { email, password } = req.body || {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!normalizedEmail || typeof password !== 'string') {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    try {
      const user = await UserModel.getByEmail(normalizedEmail);
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const result = await verifyPassword(password, user.password);
      if (!result.valid) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }
      if (result.needsUpgrade) {
        await UserModel.updatePassword(user.id, await hashPassword(password));
      }

      const sessionId = randomBytes(32).toString('hex');
      sessions.set(sessionId, {
        user: publicUser(user),
        expiresAt: Date.now() + sessionDuration,
      });
      setSessionCookie(res, sessionId);
      res.json({ user: publicUser(user) });
    } catch (error) {
      console.error('Error logging in:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  me(req, res) {
    const sessionId = req.cookies[sessionCookie];
    const session = sessions.get(sessionId);
    if (!session || session.expiresAt <= Date.now()) {
      if (sessionId) sessions.delete(sessionId);
      return res.status(401).json({ error: 'Not authenticated' });
    }
    res.json({ user: session.user });
  },

  logout(req, res) {
    const sessionId = req.cookies[sessionCookie];
    if (sessionId) sessions.delete(sessionId);
    res.clearCookie(sessionCookie, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    });
    res.status(204).end();
  },
};

export default UserController;
