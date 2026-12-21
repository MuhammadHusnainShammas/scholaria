import jwt, { SignOptions } from 'jsonwebtoken';
import { UserRole } from '../models/User';

export interface JwtPayload {
    userId: string;
    role: UserRole;
}

const getJwtSecret = (): string => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET is not defined in environment variables');
    }
    return secret;
};

export const generateToken = (payload: JwtPayload): string => {
    const secret = getJwtSecret();
    const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn'];

    return jwt.sign(payload, secret, { expiresIn });
};

export const verifyToken = (token: string): JwtPayload => {
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret);

    if (
        typeof decoded === 'string' ||
        !decoded ||
        typeof decoded.userId !== 'string' ||
        typeof decoded.role !== 'string'
    ) {
        throw new Error('Invalid token payload');
    }

    return {
        userId: decoded.userId,
        role: decoded.role as UserRole,
    };
};

export default generateToken;
