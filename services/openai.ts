const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY!;

export interface ProspectInput {
  firstName: string;
  lastName: string;
  jobTitle: string;
  company: string;
  companyDescription?: string;
  linkedinUrl?: string;
  recentActivity?: string;
  senderName: string;
  senderCompany: string;
  senderValueProp: string;
  channel: 'email' | 'linkedin' | 'twitter';
  tone: 'professional' | 'casual' | 'friendly';
}

export interface GeneratedMessage {
  subject?: string;
  body: string;
  followUps: string[];
  personalizationNotes: string;
  estimatedReplyRate: number;
}

export async function generateOutreachMessage(
  prospect: ProspectInput
): Promise<GeneratedMessage> {
  const channelInstructions = {
    email: 'Write a cold email with subject line. Keep under 150 words. Include personalized opener, clear value prop, and single CTA.',
    linkedin: 'Write a LinkedIn connection request message. Max 300 characters. Be conversational and reference something specific.',
    twitter: 'Write a Twitter/X DM. Max 280 chars. Hook with a compliment or observation, then soft pitch.',
  };

  const systemPrompt = `You are a world-class B2B sales copywriter specializing in hyper-personalized outreach.
Your messages feel like they were written by a human who actually researched the prospect.
You never use generic templates. Every message references something specific about the prospect.
Response rate benchmarks: Cold email avg 5%, great personalized email 15-30%.`;

  const userPrompt = `Generate a highly personalized ${prospect.channel} outreach message.

PROSPECT:
- Name: ${prospect.firstName} ${prospect.lastName}
- Title: ${prospect.jobTitle} at ${prospect.company}
- Company: ${prospect.companyDescription || prospect.company}
- LinkedIn: ${prospect.linkedinUrl || 'not provided'}
- Recent Activity: ${prospect.recentActivity || 'not provided'}

SENDER:
- Name: ${prospect.senderName}
- Company: ${prospect.senderCompany}
- Value Proposition: ${prospect.senderValueProp}

INSTRUCTIONS:
- Tone: ${prospect.tone}
- ${channelInstructions[prospect.channel]}
- Personalize based on their role, company, and any signals
- Do NOT mention you're using AI
- End with a low-friction CTA

Return as JSON:
{
  ${prospect.channel === 'email' ? '"subject": "email subject line",' : ''}
  "body": "the message",
  "followUps": ["follow-up 1", "follow-up 2"],
  "personalizationNotes": "why this will resonate",
  "estimatedReplyRate": 15
}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.75,
    }),
  });

  if (!response.ok) throw new Error(`OpenAI error: ${response.statusText}`);
  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
}

export async function enrichProspect(linkedinUrl: string): Promise<Partial<ProspectInput>> {
  // In production this would call a LinkedIn scraping service (Apollo, Hunter, etc.)
  // For MVP, we use AI to infer from URL structure
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{
        role: 'user',
        content: `Given this LinkedIn URL: ${linkedinUrl}, extract the person's name and any identifiable info from the URL slug. Return JSON: { "firstName": "", "lastName": "", "linkedinSlug": "" }`,
      }],
      response_format: { type: 'json_object' },
    }),
  });

  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
}

export async function generateSequence(
  prospect: ProspectInput,
  sequenceLength: number = 4
): Promise<GeneratedMessage[]> {
  const messages: GeneratedMessage[] = [];
  const baseMessage = await generateOutreachMessage(prospect);
  messages.push(baseMessage);

  // Generate follow-ups
  for (let i = 1; i < sequenceLength; i++) {
    const followUp = await generateOutreachMessage({
      ...prospect,
      recentActivity: `No reply to previous message ${i}. Keep it short and add value.`,
    });
    messages.push(followUp);
  }

  return messages;
}
