import { Router, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticateJWT, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get usage statistics
router.get('/', authenticateJWT, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        // Today's usage
        const todayUsage = await prisma.moderationLog.count({
            where: {
                userId,
                createdAt: { gte: startOfDay }
            }
        });

        // This month's usage
        const monthUsage = await prisma.moderationLog.count({
            where: {
                userId,
                createdAt: { gte: startOfMonth }
            }
        });

        // Total usage
        const totalUsage = await prisma.moderationLog.count({
            where: { userId }
        });

        // Flagged content count
        const flaggedCount = await prisma.moderationLog.count({
            where: { userId, flagged: true }
        });

        // Usage by content type
        const textCount = await prisma.moderationLog.count({
            where: { userId, contentType: 'text' }
        });
        const imageCount = await prisma.moderationLog.count({
            where: { userId, contentType: 'image' }
        });
        const videoCount = await prisma.moderationLog.count({
            where: { userId, contentType: 'video' }
        });
        const audioCount = await prisma.moderationLog.count({
            where: { userId, contentType: 'audio' }
        });

        // Recent logs
        const recentLogs = await prisma.moderationLog.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 10,
            select: {
                id: true,
                contentType: true,
                flagged: true,
                action: true,
                categories: true,
                processingMs: true,
                createdAt: true
            }
        });

        // Usage over last 7 days
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
            const dayEnd = new Date(dayStart);
            dayEnd.setDate(dayEnd.getDate() + 1);

            const count = await prisma.moderationLog.count({
                where: {
                    userId,
                    createdAt: { gte: dayStart, lt: dayEnd }
                }
            });

            last7Days.push({
                date: dayStart.toISOString().split('T')[0],
                count
            });
        }

        res.json({
            usage: {
                today: todayUsage,
                month: monthUsage,
                total: totalUsage,
                flagged: flaggedCount
            },
            byContentType: {
                text: textCount,
                image: imageCount,
                video: videoCount,
                audio: audioCount
            },
            last7Days,
            recentLogs: recentLogs.map(log => ({
                ...log,
                categories: JSON.parse(log.categories)
            }))
        });
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ error: 'Failed to fetch statistics' });
    }
});

// Get moderation logs with pagination
router.get('/logs', authenticateJWT, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const contentType = req.query.type as string;
        const flaggedOnly = req.query.flagged === 'true';

        const where: any = { userId };
        if (contentType) where.contentType = contentType;
        if (flaggedOnly) where.flagged = true;

        const [logs, total] = await Promise.all([
            prisma.moderationLog.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true,
                    contentType: true,
                    flagged: true,
                    action: true,
                    categories: true,
                    processingMs: true,
                    createdAt: true
                }
            }),
            prisma.moderationLog.count({ where })
        ]);

        res.json({
            logs: logs.map(log => ({
                ...log,
                categories: JSON.parse(log.categories)
            })),
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Logs error:', error);
        res.status(500).json({ error: 'Failed to fetch logs' });
    }
});

export { router as statsRouter };
