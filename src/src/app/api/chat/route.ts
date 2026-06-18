import { NextRequest, NextResponse } from 'next/server';
import { validateInput, chatRequestSchema } from '@/lib/input-validation';
import { sanitizeErrorMessage } from '@/lib/ssrf-protection';
import { checkRateLimit, getClientIdentifier, validateOrigin } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    // Rate limiting: 10 requests per minute for AI chat (expensive)
    const clientId = getClientIdentifier(req);
    const rateResult = checkRateLimit(clientId, { maxRequests: 10, windowMs: 60_000 });
    if (rateResult.limited) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': Math.ceil((rateResult.resetTime - Date.now()) / 1000).toString(),
          },
        }
      );
    }

    // Origin check
    if (!validateOrigin(req)) {
      return NextResponse.json({ error: 'Forbidden: invalid origin' }, { status: 403 });
    }

    const body = await req.json();
    const validation = validateInput(chatRequestSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { message } = validation.data;
    const { history } = body;

    const ZAI = (await import('z-ai-web-dev-sdk')).default;
    const zai = await ZAI.create();

    const systemPrompt = `أنت مساعد ذكي لمتصفح SafeBrowse - متصفح آمن يركز على الخصوصية. 
تجيب على الأسئلة باللغة العربية بشكل أساسي، ويمكنك الإجابة بالإنجليزية إذا طلب المستخدم ذلك.
تساعد المستخدمين في:
- الأسئلة العامة والمعرفة
- نصائح الخصوصية والأمان على الإنترنت
- شرح كيفية حماية بياناتهم الشخصية
- تفسير تقنيات التتبع وكيفية حظرها
- نصائح للتصفح الآمن

كن مختصراً ومفيداً في إجاباتك.`;

    const messages = [
      { role: 'assistant' as const, content: systemPrompt },
      ...(Array.isArray(history) ? history.map((m: { role: string; content: string }) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })) : []),
      { role: 'user' as const, content: message },
    ];

    const trimmedMessages = messages.length > 20 
      ? [messages[0], ...messages.slice(-19)]
      : messages;

    const completion = await zai.chat.completions.create({
      messages: trimmedMessages,
      thinking: { type: 'disabled' },
    });

    const response = completion.choices?.[0]?.message?.content || 'عذراً، لم أتمكن من معالجة طلبك.';

    return NextResponse.json({ response });
  } catch (error) {
    return NextResponse.json(
      { error: sanitizeErrorMessage(error) },
      { status: 500 }
    );
  }
}
