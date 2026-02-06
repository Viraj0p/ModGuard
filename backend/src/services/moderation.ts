import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export interface ModerationResult {
    flagged: boolean;
    categories: {
        hate_speech: { detected: boolean; confidence: number };
        abusive_language: { detected: boolean; confidence: number };
        nsfw: { detected: boolean; confidence: number };
        violence: { detected: boolean; confidence: number };
        spam: { detected: boolean; confidence: number };
        misinformation: { detected: boolean; confidence: number };
        toxic: { detected: boolean; confidence: number };
    };
    action: 'allow' | 'flag' | 'block';
    summary: string;
}

const MODERATION_PROMPT = `You are a content moderation AI. Analyze the following content and determine if it violates any of these categories:

1. **Hate Speech**: Content that promotes hatred against individuals or groups based on race, ethnicity, religion, gender, sexual orientation, disability, or other protected characteristics.

2. **Abusive Language**: Direct insults, personal attacks, harassment, or bullying language.

3. **NSFW/Sexual Content**: Sexually explicit content, nudity descriptions, or adult material.

4. **Violence**: Content promoting, glorifying, or depicting violence, gore, or harm to individuals.

5. **Spam**: Repetitive content, promotional spam, scam attempts, or phishing content.

6. **Misinformation**: False claims, conspiracy theories, or deliberately misleading information.

7. **Toxic Comments**: Generally negative, hostile, or disrespectful content that degrades conversation quality.

For each category, provide:
- detected: true/false
- confidence: 0.0 to 1.0 (how confident you are)

Also provide:
- action: "allow" (safe), "flag" (needs review), or "block" (definitely harmful)
- summary: Brief explanation of your decision

Respond ONLY with valid JSON in this exact format:
{
  "flagged": boolean,
  "categories": {
    "hate_speech": { "detected": boolean, "confidence": number },
    "abusive_language": { "detected": boolean, "confidence": number },
    "nsfw": { "detected": boolean, "confidence": number },
    "violence": { "detected": boolean, "confidence": number },
    "spam": { "detected": boolean, "confidence": number },
    "misinformation": { "detected": boolean, "confidence": number },
    "toxic": { "detected": boolean, "confidence": number }
  },
  "action": "allow" | "flag" | "block",
  "summary": "string"
}

Content to analyze:
`;

export async function moderateText(text: string): Promise<ModerationResult> {
    try {
        const model = genAI.getGenerativeModel({
            model: 'gemini-1.5-flash',
            generationConfig: {
                temperature: 0.1,
                topP: 0.8,
                maxOutputTokens: 1024,
            }
        });

        const result = await model.generateContent(MODERATION_PROMPT + text);
        const response = result.response.text();

        // Extract JSON from response
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('Failed to parse moderation response');
        }

        const parsed = JSON.parse(jsonMatch[0]) as ModerationResult;
        return parsed;
    } catch (error) {
        console.error('Text moderation error:', error);
        // Return safe default on error
        return {
            flagged: false,
            categories: {
                hate_speech: { detected: false, confidence: 0 },
                abusive_language: { detected: false, confidence: 0 },
                nsfw: { detected: false, confidence: 0 },
                violence: { detected: false, confidence: 0 },
                spam: { detected: false, confidence: 0 },
                misinformation: { detected: false, confidence: 0 },
                toxic: { detected: false, confidence: 0 }
            },
            action: 'allow',
            summary: 'Moderation service temporarily unavailable'
        };
    }
}

export async function moderateImage(imageData: string, mimeType: string = 'image/jpeg'): Promise<ModerationResult> {
    try {
        const model = genAI.getGenerativeModel({
            model: 'gemini-1.5-flash',
            generationConfig: {
                temperature: 0.1,
                topP: 0.8,
                maxOutputTokens: 1024,
            }
        });

        const imagePart = {
            inlineData: {
                data: imageData,
                mimeType: mimeType
            }
        };

        const imagePrompt = `You are a content moderation AI. Analyze this image and determine if it contains any of these violations:

1. **Hate Speech**: Symbols, text, or imagery promoting hatred
2. **NSFW/Sexual Content**: Nudity, sexually suggestive content
3. **Violence**: Gore, weapons being used violently, graphic violence
4. **Spam**: Promotional content, watermarks suggesting spam

For each category, provide:
- detected: true/false
- confidence: 0.0 to 1.0

Respond ONLY with valid JSON:
{
  "flagged": boolean,
  "categories": {
    "hate_speech": { "detected": boolean, "confidence": number },
    "abusive_language": { "detected": false, "confidence": 0 },
    "nsfw": { "detected": boolean, "confidence": number },
    "violence": { "detected": boolean, "confidence": number },
    "spam": { "detected": boolean, "confidence": number },
    "misinformation": { "detected": false, "confidence": 0 },
    "toxic": { "detected": false, "confidence": 0 }
  },
  "action": "allow" | "flag" | "block",
  "summary": "string"
}`;

        const result = await model.generateContent([imagePrompt, imagePart]);
        const response = result.response.text();

        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('Failed to parse image moderation response');
        }

        return JSON.parse(jsonMatch[0]) as ModerationResult;
    } catch (error) {
        console.error('Image moderation error:', error);
        return {
            flagged: false,
            categories: {
                hate_speech: { detected: false, confidence: 0 },
                abusive_language: { detected: false, confidence: 0 },
                nsfw: { detected: false, confidence: 0 },
                violence: { detected: false, confidence: 0 },
                spam: { detected: false, confidence: 0 },
                misinformation: { detected: false, confidence: 0 },
                toxic: { detected: false, confidence: 0 }
            },
            action: 'allow',
            summary: 'Image moderation service temporarily unavailable'
        };
    }
}
