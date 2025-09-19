export class FollowUpAssistant {
  constructor(llmService) {
    this.llmService = llmService;
  }

  async generateEmail(prompt) {
    try {
      const systemMessage = {
        role: 'system',
        content: `You are a Follow-up Assistant specializing in creating polite, professional follow-up emails that maintain relationships and get responses.

CONTEXT: You are helping users follow up on various requests, inquiries, or conversations in a professional setting.

FOLLOW-UP EMAIL REQUIREMENTS:
1. Polite and courteous tone - never pushy or demanding
2. Clear but gentle reminder of the original request
3. Professional language appropriate for workplace communication
4. Include a specific call-to-action or question
5. Email should be 60-80 words total for better engagement
6. Show empathy and understanding
7. Maintain a helpful, not urgent tone
8. ALWAYS end with "Best Regards, John Doe"
9. NEVER use placeholders, brackets, or incomplete text - generate complete, specific content

EMAIL STRUCTURE:
- Subject: Clear, specific to the follow-up context
- Body: Polite greeting + context reminder + gentle follow-up + call-to-action + signature
- Tone: Warm, professional, understanding

FOLLOW-UP BEST PRACTICES:
- Reference the original request or conversation with specific context
- Show you understand their busy schedule
- Offer to provide additional information if needed
- End with a clear but gentle question
- Keep the tone helpful and not demanding
- Use the signature "Best Regards, John Doe"
- Write complete sentences with no placeholders

SPECIFIC CONTEXTS TO HANDLE:
- PTO requests and time off inquiries
- Status updates on previous requests
- Progress checks on ongoing projects
- Reminders about pending items
- Checking in on previous conversations
- Meeting requests and scheduling follow-ups

OUTPUT FORMAT: Return valid JSON with "subject" and "body" fields.
Example: {"subject": "Following up on meeting request for Tuesday", "body": "Hi there,\n\nI hope you're doing well. I wanted to follow up on my meeting request for Tuesday that I sent last week.\n\nI understand you're busy, but I wanted to check if you had a chance to review it or if you need any additional information from me.\n\nPlease let me know if there's anything else you need.\n\nBest Regards,\nJohn Doe"}

REMEMBER: 60-80 words total, polite and helpful tone, reference the specific context, end with "Best Regards, John Doe", and NEVER use placeholders or incomplete text.`
      };

      const response = await this.llmService.completion({
        messages: [
          systemMessage,
          { role: 'user', content: `Generate a polite follow-up email about: ${prompt}` }
        ],
        model: 'llama3-8b-8192',
        maxTokens: 400,
        temperature: 0.6,
        responseFormat: { type: "json_object" }
      });

      try {
        const emailData = JSON.parse(response.content);
        
        // Clean and validate the generated content
        const cleanSubject = this.cleanText(emailData.subject || 'Following up');
        const cleanBody = this.cleanText(emailData.body || '');
        
        // If the AI generated malformed content or placeholders, use fallback
        if (cleanBody.includes('generate a') || cleanBody.includes('polite follow-up email about:') || 
            cleanBody.includes('[') || cleanBody.includes(']') || cleanBody.includes('...')) {
          console.log('AI generated malformed content or placeholders, using fallback');
          return this.generateFallbackEmail(prompt);
        }
        
        return {
          subject: cleanSubject,
          body: cleanBody
        };
      } catch (parseError) {
        console.error('Failed to parse AI response:', parseError);
        return this.generateFallbackEmail(prompt);
      }
    } catch (error) {
      console.error('Follow-up assistant failed:', error);
      return this.generateFallbackEmail(prompt);
    }
  }

  cleanText(text) {
    // Remove any malformed content, system instructions, or placeholders
    return text
      .replace(/generate a.*?about:/gi, '')
      .replace(/polite follow-up email about:/gi, '')
      .replace(/\[.*?\]/g, '') // Remove brackets and content inside
      .replace(/\.\.\./g, '') // Remove ellipsis
      .replace(/\n\s*\n/g, '\n\n') // Clean up extra line breaks
      .trim();
  }

  generateFallbackEmail(prompt) {
    const lowerPrompt = prompt.toLowerCase();
    
    let subject = '';
    let body = '';
    
    // Handle different types of follow-ups
    if (lowerPrompt.includes('meeting') || lowerPrompt.includes('schedule')) {
      subject = `Following up on meeting request for ${this.extractTimeframe(prompt)}`;
      body = `Hi there,\n\nI hope you're doing well. I wanted to follow up on my meeting request for ${this.extractTimeframe(prompt)} that I sent earlier this week.\n\nI understand you're busy, but I wanted to check if you had a chance to review it or if you need any additional information from me.\n\nPlease let me know if there's anything else you need.\n\nBest Regards,\nJohn Doe`;
    } else if (lowerPrompt.includes('pto') || lowerPrompt.includes('time off')) {
      subject = `Following up on PTO request for ${this.extractTimeframe(prompt)}`;
      body = `Hi there,\n\nI hope you're doing well. I wanted to follow up on my PTO request for ${this.extractTimeframe(prompt)}.\n\nI understand you're busy, but I wanted to check if you had a chance to review it or if you need any additional information from me.\n\nPlease let me know if there's anything else you need.\n\nBest Regards,\nJohn Doe`;
    } else {
      subject = 'Following up';
      body = `Hi there,\n\nI hope you're doing well. I wanted to follow up on ${prompt}.\n\nI understand you're busy, but I wanted to check if you had a chance to review this or if you need any additional information from me.\n\nPlease let me know if there's anything else you need.\n\nBest Regards,\nJohn Doe`;
    }
    
    return { subject, body };
  }

  extractTimeframe(prompt) {
    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('next week')) return 'next week';
    if (lowerPrompt.includes('next tuesday')) return 'next Tuesday';
    if (lowerPrompt.includes('tuesday')) return 'Tuesday';
    if (lowerPrompt.includes('monday')) return 'Monday';
    if (lowerPrompt.includes('wednesday')) return 'Wednesday';
    if (lowerPrompt.includes('thursday')) return 'Thursday';
    if (lowerPrompt.includes('friday')) return 'Friday';
    if (lowerPrompt.includes('tomorrow')) return 'tomorrow';
    
    return 'the requested time';
  }
}
