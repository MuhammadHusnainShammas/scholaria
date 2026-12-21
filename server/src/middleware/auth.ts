import { NextFunction, Request, Response } from 'express';
import User, { UserRole } from '../models/User';
import { verifyToken } from '../utils/generateToken';

export interface AuthenticatedUser {
    userId: string;
    role: UserRole;
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthenticatedUser;
        }
    }
}

export const protect = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                message: 'Not authorized: missing or malformed Bearer token',
            });
            return;
        }

        const token = authHeader.slice(7).trim();
        if (!token) {
            res.status(401).json({
                success: false,
                message: 'Not authorized: token is empty',
            });
            return;
        }

        const decoded = verifyToken(token);

        const user = await User.findById(decoded.userId).select('_id role isActive');
        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Not authorized: user no longer exists',
            });
            return;
        }

        if (!user.isActive) {
            res.status(403).json({
                success: false,
                message: 'Account is deactivated. Please contact an administrator.',
            });
            return;
        }

        req.user = {
            userId: user._id.toString(),
            role: user.role,
        };

        next();
    } catch {
        res.status(401).json({
            success: false,
            message: 'Not authorized: invalid or expired token',
        });
    }
};

export const authorize = (...roles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authorized: authentication required',
            });
            return;
        }

        if (!roles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: `Forbidden: role '${req.user.role}' is not permitted to access this resource`,
            });
            return;
        }

        next();
    };
};
