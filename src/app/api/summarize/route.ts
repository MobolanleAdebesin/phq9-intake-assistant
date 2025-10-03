import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { z } from 'zod';

const SummarizeRequest = z.object({
    phq9Responses: z.array(z.number().min(0).max(3)).length(9, 'PHQ-9 requires exactly 9 responses'),
    totalScore: z.number().min(0).max(27, 'Total score must be between 0-27'),
    severityCategory: z.enum(['minimal', 'mild', 'moderate', 'moderately_severe', 'severe']),
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { phq9Responses, totalScore, severityCategory } = SummarizeRequest.parse(body);

        if (!process.env.OPENAI_API_KEY) {
            return NextResponse.json(
                { error: 'OpenAI API key not configured' },
                { status: 500 }
            );
        }

        const client = new OpenAI.OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });

        const systemPrompt = `You are an AI intake assistant for adolescent clinics. 
            You will be given PHQ-9 responses, total score, and severity category.
            Your job:
            - Create a structured summary for providers.
            - Include the severity band (minimal, mild, moderate, moderately severe, severe).
            - Highlight if item 9 (self-harm/suicidality) is greater than 0.
            - Provide a brief narrative summary of key reported symptoms.
            - Keep it under 150 words.
            - Do not give medical advice. Only summarize and flag risk.`;

        const userContent = `PHQ-9 Responses: [${phq9Responses.join(', ')}]
            Total Score: ${totalScore}
            Severity Category: ${severityCategory}
            Item 9 (self-harm/suicidality): ${phq9Responses[8]}`;

        const completion = await client.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userContent },
            ],
            max_tokens: 200,
            temperature: 0.3,
        });

        const summary = completion.choices[0]?.message?.content;

        if (!summary) {
            return NextResponse.json(
                { error: 'Failed to generate summary' },
                { status: 500 }
            );
        }

        return NextResponse.json({
            summary,
            wordCount: summary.split(/\s+/).length,
            totalScore,
            severityCategory,
            hasSelfHarmRisk: phq9Responses[8] > 0,
            item9Score: phq9Responses[8],
        });

  } catch (error: any) {
    console.error('Summarize API error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.issues },
        { status: 400 }
      );
    }

        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
