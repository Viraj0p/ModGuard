import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';

export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
    };
    apiKey?: {
        id: string;
        userId: string;
    };
}

// Middleware for dashboard authentication (JWT)
export async function authenticateJWT(req: AuthRequest, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as { userId: string; email: string };

        const user = await prisma.user.findUnique({
            where: { id: decoded.userId }
        });

        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }

        req.user = { id: user.id, email: user.email };
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
}

// Middleware for API key authentication (for moderation endpoints)
export async function authenticateApiKey(req: AuthRequest, res: Response, next: NextFunction) {
    const authHeader = req.headers['x-api-key'] as string || req.headers.authorization;

    let apiKeyValue: string | undefined;

    if (authHeader?.startsWith('Bearer ')) {
        apiKeyValue = authHeader.split(' ')[1];
    } else if (authHeader) {
        apiKeyValue = authHeader;
    }

    if (!apiKeyValue) {
        return res.status(401).json({
            error: 'Missing API key',
            hint: 'Include your API key in the X-API-Key header or as Bearer token'
        });
    }

    try {
        const apiKey = await prisma.apiKey.findUnique({
            where: { key: apiKeyValue },
            include: { user: true }
        });

        if (!apiKey) {
            return res.status(401).json({ error: 'Invalid API key' });
        }

        if (!apiKey.isActive) {
            return res.status(403).json({ error: 'API key is disabled' });
        }

        // Update usage stats
        await prisma.apiKey.update({
            where: { id: apiKey.id },
            data: {
                usageCount: { increment: 1 },
                lastUsed: new Date()
            }
        });

        req.apiKey = { id: apiKey.id, userId: apiKey.userId };
        req.user = { id: apiKey.user.id, email: apiKey.user.email };
        next();
    } catch (error) {
        console.error('API key auth error:', error);
        return res.status(500).json({ error: 'Authentication error' });
    }
}
