import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../lib/prisma.js';
import { authenticateApiKey, AuthRequest } from '../middleware/auth.js';
import { moderateText, moderateImage, ModerationResult } from '../services/moderation.js';

const router = Router();

// Text moderation endpoint
router.post('/text', authenticateApiKey, async (req: AuthRequest, res: Response) => {
    const startTime = Date.now();

    try {
        const { text, options } = req.body;

        if (!text || typeof text !== 'string') {
            return res.status(400).json({ error: 'Text content is required' });
        }

        if (text.length > 50000) {
            return res.status(400).json({ error: 'Text exceeds maximum length of 50,000 characters' });
        }

        // Perform moderation
        const result = await moderateText(text);
        const processingMs = Date.now() - startTime;

        // Log the moderation
        await prisma.moderationLog.create({
            data: {
                userId: req.user!.id,
                apiKeyId: req.apiKey!.id,
                contentType: 'text',
                inputHash: Buffer.from(text.slice(0, 100)).toString('base64'),
                flagged: result.flagged,
                categories: JSON.stringify(result.categories),
                action: result.action,
                processingMs
            }
        });

        res.json({
            id: `mod_${uuidv4().slice(0, 12)}`,
            ...result,
            processingMs,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Text moderation error:', error);
        res.status(500).json({ error: 'Moderation failed' });
    }
});

// Image moderation endpoint
router.post('/image', authenticateApiKey, async (req: AuthRequest, res: Response) => {
    const startTime = Date.now();

    try {
        const { image, url, mimeType } = req.body;

        let imageData: string;
        let imageMimeType = mimeType || 'image/jpeg';

        if (image) {
            // Base64 encoded image
            imageData = image.replace(/^data:image\/\w+;base64,/, '');
        } else if (url) {
            // Fetch image from URL
            try {
                const response = await fetch(url);
                const buffer = await response.arrayBuffer();
                imageData = Buffer.from(buffer).toString('base64');
                imageMimeType = response.headers.get('content-type') || 'image/jpeg';
            } catch (fetchError) {
                return res.status(400).json({ error: 'Failed to fetch image from URL' });
            }
        } else {
            return res.status(400).json({
                error: 'Image data required',
                hint: 'Provide either "image" (base64) or "url" in request body'
            });
        }

        // Perform moderation
        const result = await moderateImage(imageData, imageMimeType);
        const processingMs = Date.now() - startTime;

        // Log the moderation
        await prisma.moderationLog.create({
            data: {
                userId: req.user!.id,
                apiKeyId: req.apiKey!.id,
                contentType: 'image',
                flagged: result.flagged,
                categories: JSON.stringify(result.categories),
                action: result.action,
                processingMs
            }
        });

        res.json({
            id: `mod_${uuidv4().slice(0, 12)}`,
            ...result,
            processingMs,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Image moderation error:', error);
        res.status(500).json({ error: 'Image moderation failed' });
    }
});

// Video moderation endpoint (frame extraction approach)
router.post('/video', authenticateApiKey, async (req: AuthRequest, res: Response) => {
    const startTime = Date.now();

    try {
        const { frames, url } = req.body;

        if (!frames || !Array.isArray(frames) || frames.length === 0) {
            return res.status(400).json({
                error: 'Video frames required',
                hint: 'Extract frames from video and send as array of base64 images'
            });
        }

        // Analyze multiple frames
        const frameResults: ModerationResult[] = [];
        for (const frame of frames.slice(0, 10)) { // Max 10 frames
            const result = await moderateImage(frame.data || frame, frame.mimeType || 'image/jpeg');
            frameResults.push(result);
        }

        // Aggregate results - flag if any frame is flagged
        const aggregatedResult: ModerationResult = {
            flagged: frameResults.some(r => r.flagged),
            categories: {
                hate_speech: {
                    detected: frameResults.some(r => r.categories.hate_speech.detected),
                    confidence: Math.max(...frameResults.map(r => r.categories.hate_speech.confidence))
                },
                abusive_language: { detected: false, confidence: 0 },
                nsfw: {
                    detected: frameResults.some(r => r.categories.nsfw.detected),
                    confidence: Math.max(...frameResults.map(r => r.categories.nsfw.confidence))
                },
                violence: {
                    detected: frameResults.some(r => r.categories.violence.detected),
                    confidence: Math.max(...frameResults.map(r => r.categories.violence.confidence))
                },
                spam: {
                    detected: frameResults.some(r => r.categories.spam.detected),
                    confidence: Math.max(...frameResults.map(r => r.categories.spam.confidence))
                },
                misinformation: { detected: false, confidence: 0 },
                toxic: { detected: false, confidence: 0 }
            },
            action: frameResults.some(r => r.action === 'block') ? 'block' :
                frameResults.some(r => r.action === 'flag') ? 'flag' : 'allow',
            summary: `Analyzed ${frames.length} frames. ${frameResults.filter(r => r.flagged).length} flagged.`
        };

        const processingMs = Date.now() - startTime;

        // Log the moderation
        await prisma.moderationLog.create({
            data: {
                userId: req.user!.id,
                apiKeyId: req.apiKey!.id,
                contentType: 'video',
                flagged: aggregatedResult.flagged,
                categories: JSON.stringify(aggregatedResult.categories),
                action: aggregatedResult.action,
                processingMs
            }
        });

        res.json({
            id: `mod_${uuidv4().slice(0, 12)}`,
            ...aggregatedResult,
            framesAnalyzed: frames.length,
            processingMs,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Video moderation error:', error);
        res.status(500).json({ error: 'Video moderation failed' });
    }
});

// Audio moderation endpoint
router.post('/audio', authenticateApiKey, async (req: AuthRequest, res: Response) => {
    const startTime = Date.now();

    try {
        const { transcript, audio } = req.body;

        if (!transcript) {
            return res.status(400).json({
                error: 'Audio transcript required',
                hint: 'Use a speech-to-text service to transcribe audio, then send the transcript'
            });
        }

        // Moderate the transcript as text
        const result = await moderateText(transcript);
        const processingMs = Date.now() - startTime;

        // Log the moderation
        await prisma.moderationLog.create({
            data: {
                userId: req.user!.id,
                apiKeyId: req.apiKey!.id,
                contentType: 'audio',
                flagged: result.flagged,
                categories: JSON.stringify(result.categories),
                action: result.action,
                processingMs
            }
        });

        res.json({
            id: `mod_${uuidv4().slice(0, 12)}`,
            ...result,
            processingMs,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Audio moderation error:', error);
        res.status(500).json({ error: 'Audio moderation failed' });
    }
});

export { router as moderateRouter };
