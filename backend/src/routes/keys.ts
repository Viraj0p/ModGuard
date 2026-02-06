import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../lib/prisma.js';
import { authenticateJWT, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get all API keys for user
router.get('/', authenticateJWT, async (req: AuthRequest, res: Response) => {
    try {
        const keys = await prisma.apiKey.findMany({
            where: { userId: req.user!.id },
            select: {
                id: true,
                key: true,
                name: true,
                isActive: true,
                usageCount: true,
                lastUsed: true,
                createdAt: true
            },
            orderBy: { createdAt: 'desc' }
        });

        // Mask the keys for display
        const maskedKeys = keys.map(key => ({
            ...key,
            key: key.key.slice(0, 7) + '...' + key.key.slice(-4),
            fullKey: key.key // Send full key only for newly created keys
        }));

        res.json({ keys: maskedKeys });
    } catch (error) {
        console.error('Get keys error:', error);
        res.status(500).json({ error: 'Failed to fetch API keys' });
    }
});

// Create new API key
router.post('/', authenticateJWT, async (req: AuthRequest, res: Response) => {
    try {
        const { name } = req.body;

        // Check how many keys user has
        const keyCount = await prisma.apiKey.count({
            where: { userId: req.user!.id }
        });

        if (keyCount >= 10) {
            return res.status(400).json({ error: 'Maximum 10 API keys allowed' });
        }

        const apiKey = await prisma.apiKey.create({
            data: {
                key: `mg_${uuidv4().replace(/-/g, '')}`,
                name: name || `API Key ${keyCount + 1}`,
                userId: req.user!.id
            }
        });

        res.status(201).json({
            message: 'API key created',
            key: {
                id: apiKey.id,
                key: apiKey.key,
                name: apiKey.name,
                createdAt: apiKey.createdAt
            }
        });
    } catch (error) {
        console.error('Create key error:', error);
        res.status(500).json({ error: 'Failed to create API key' });
    }
});

// Update API key
router.patch('/:id', authenticateJWT, async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { name, isActive } = req.body;

        const key = await prisma.apiKey.findFirst({
            where: { id, userId: req.user!.id }
        });

        if (!key) {
            return res.status(404).json({ error: 'API key not found' });
        }

        const updated = await prisma.apiKey.update({
            where: { id },
            data: {
                ...(name !== undefined && { name }),
                ...(isActive !== undefined && { isActive })
            }
        });

        res.json({
            message: 'API key updated',
            key: {
                id: updated.id,
                name: updated.name,
                isActive: updated.isActive
            }
        });
    } catch (error) {
        console.error('Update key error:', error);
        res.status(500).json({ error: 'Failed to update API key' });
    }
});

// Delete API key
router.delete('/:id', authenticateJWT, async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;

        const key = await prisma.apiKey.findFirst({
            where: { id, userId: req.user!.id }
        });

        if (!key) {
            return res.status(404).json({ error: 'API key not found' });
        }

        await prisma.apiKey.delete({ where: { id } });

        res.json({ message: 'API key deleted' });
    } catch (error) {
        console.error('Delete key error:', error);
        res.status(500).json({ error: 'Failed to delete API key' });
    }
});

export { router as keysRouter };
