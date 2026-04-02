import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database.js';
import redis from '../config/redis.js';
import { config } from '../config/index.js';
import type { JWTPayload } from '../types/index.js';

const BCRYPT_ROUNDS = 12;

export class AuthService {
  async register(data: {
    email: string;
    password: string;
    role: 'VOLUNTEER' | 'PROFESSIONAL';
    displayName: string;
    profession?: string;
    licenseNumber?: string;
    specialties?: string[];
  }) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('El email ya está registrado');
    }

    const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        role: data.role,
        displayName: data.displayName,
        profession: data.profession,
        licenseNumber: data.licenseNumber,
        specialties: data.specialties || [],
      },
    });

    const tokens = await this.generateTokens(user.id, user.role);

    return { user, ...tokens };
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.passwordHash) {
      throw new Error('Credenciales inválidas');
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);

    if (!isValid) {
      throw new Error('Credenciales inválidas');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastActive: new Date() },
    });

    const tokens = await this.generateTokens(user.id, user.role);

    return { user, ...tokens };
  }

  async createAnonymousSession() {
    const anonymousId = uuidv4();
    const user = await prisma.user.create({
      data: {
        id: anonymousId,
        displayName: `Usuario ${anonymousId.slice(0, 6)}`,
        role: 'USER',
      },
    });

    const tokens = await this.generateTokens(user.id, user.role);

    return { user, ...tokens };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = jwt.verify(refreshToken, config.jwt.refreshSecret) as JWTPayload;

      const storedToken = await redis.get(`refresh_token:${payload.jti}`);
      if (!storedToken) {
        throw new Error('Token inválido o expirado');
      }

      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new Error('Usuario no encontrado');
      }

      await redis.del(`refresh_token:${payload.jti}`);

      const tokens = await this.generateTokens(user.id, user.role);

      return { user, ...tokens };
    } catch (error) {
      throw new Error('Token de refresh inválido');
    }
  }

  async logout(tokenId: string) {
    await redis.del(`refresh_token:${tokenId}`);
    await redis.del(`access_token:${tokenId}`);
  }

  verifyToken(token: string): JWTPayload {
    return jwt.verify(token, config.jwt.secret) as JWTPayload;
  }

  private async generateTokens(userId: string, role: string) {
    const jti = uuidv4();
    const refreshJti = uuidv4();

    const accessToken = jwt.sign(
      { sub: userId, role, jti },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn as jwt.SignOptions['expiresIn'] }
    );

    const refreshToken = jwt.sign(
      { sub: userId, role, jti: refreshJti },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshExpiresIn as jwt.SignOptions['expiresIn'] }
    );

    await redis.setex(`refresh_token:${refreshJti}`, 7 * 24 * 60 * 60, userId);
    await redis.setex(`access_token:${jti}`, 24 * 60 * 60, userId);

    return {
      accessToken,
      refreshToken,
      tokenId: jti,
    };
  }

  async getUserById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        profession: true,
        specialties: true,
        reputationScore: true,
        totalSessions: true,
        isAvailable: true,
      },
    });
  }

  async googleAuth(googleUser: {
    email: string;
    name: string;
    picture?: string;
    googleId: string;
  }) {
    let user = await prisma.user.findUnique({
      where: { email: googleUser.email },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: googleUser.email,
          displayName: googleUser.name,
          avatarUrl: googleUser.picture,
          role: 'VOLUNTEER',
        },
      });
    } else {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          lastActive: new Date(),
          avatarUrl: googleUser.picture || user.avatarUrl,
        },
      });
    }

    const tokens = await this.generateTokens(user.id, user.role);

    return { user, ...tokens };
  }

  getGoogleAuthUrl(): string {
    const clientId = config.google.clientId;
    const redirectUri = encodeURIComponent(`${process.env.API_URL || 'http://localhost:3001'}/api/auth/google/callback`);
    return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&response_type=code&redirect_uri=${redirectUri}&scope=email%20profile&access_type=offline`;
  }
}

export const authService = new AuthService();
