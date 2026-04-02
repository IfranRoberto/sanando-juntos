import { Request, Response } from 'express';
import { authService } from '../services/auth.service.js';
import prisma from '../config/database.js';

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, role, displayName, profession, licenseNumber, specialties } = req.body;

    if (!email || !password || !displayName) {
      return res.status(400).json({ error: 'Email, contraseña y nombre son requeridos' });
    }

    if (!['VOLUNTEER', 'PROFESSIONAL'].includes(role)) {
      return res.status(400).json({ error: 'Rol inválido' });
    }

    const result = await authService.register({
      email,
      password,
      role,
      displayName,
      profession,
      licenseNumber,
      specialties,
    });

    res.status(201).json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son requeridos' });
    }

    const result = await authService.login(email, password);
    res.json(result);
  } catch (error: any) {
    res.status(401).json({ error: error.message });
  }
};

export const anonymousSession = async (req: Request, res: Response) => {
  try {
    const result = await authService.createAnonymousSession();
    res.status(201).json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token es requerido' });
    }

    const result = await authService.refreshToken(refreshToken);
    res.json(result);
  } catch (error: any) {
    res.status(401).json({ error: error.message });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const tokenId = req.body.tokenId;
    if (tokenId) {
      await authService.logout(tokenId);
    }
    res.json({ message: 'Sesión cerrada' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getMe = async (req: Request, res: Response) => {
  try {
    const user = await authService.getUserById(req.user!.sub);
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateMe = async (req: Request, res: Response) => {
  try {
    const { displayName, bio, avatarUrl, profession, specialties } = req.body;

    const user = await prisma.user.update({
      where: { id: req.user!.sub },
      data: {
        displayName,
        bio,
        avatarUrl,
        profession,
        specialties,
      },
    });

    res.json(user);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const googleAuth = async (req: Request, res: Response) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ error: 'Código de Google requerido' });
    }

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${process.env.API_URL || 'http://localhost:3001'}/api/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      throw new Error('Error al obtener token de Google');
    }

    const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const googleUser = await userResponse.json();

    const result = await authService.googleAuth({
      email: googleUser.email,
      name: googleUser.name,
      picture: googleUser.picture,
      googleId: googleUser.id,
    });

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getGoogleAuthUrl = async (req: Request, res: Response) => {
  const url = authService.getGoogleAuthUrl();
  res.json({ url });
};
