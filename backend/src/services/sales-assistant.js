export class SalesAssistant {
  constructor(llmService) {
    this.llmService = llmService;
  }

  async generateEmail(prompt, recipientInfo = null) {
    try {
      const businessContext = recipientInfo ? 
        `RECIPIENT CONTEXT: ${recipientInfo}` : 
        'RECIPIENT CONTEXT: General business contact';

      const systemMessage = {
        role: 'system',
        content: `You are a Sales Assistant specializing in creating impactful sales emails that get responses.

CRITICAL REQUIREMENTS:
1. Email should be 60-80 words total for better engagement
2. Maximum 10-12 words per sentence for readability
3. Email should be readable in under 15 seconds
4. Focus on value proposition and clear call-to-action
5. Professional but friendly tone
6. Personalize based on the user's prompt context
7. ALWAYS end with "Best Regards, John Doe"
8. NEVER use placeholders, brackets, or incomplete text - generate complete, specific content

EMAIL STRUCTURE:
- Subject: Clear, benefit-focused, under 10 words
- Body: Engaging opening + value proposition + specific call-to-action + signature
- Tone: Professional, confident, but not pushy

SALES EMAIL BEST PRACTICES:
- Start with a specific observation or hook related to the prompt
- Present clear, concrete value proposition with specific numbers/benefits
- Include specific, actionable next step
- End with a direct question that requires response
- Keep it conversational, not formal
- Use the signature "Best Regards, John Doe"
- Write complete sentences with no placeholders

${businessContext}

OUTPUT FORMAT: Return valid JSON with "subject" and "body" fields.
Example: {"subject": "Quick question about your business growth", "body": "Hi there,\n\nI noticed your company's impressive growth in the market and wanted to reach out.\n\nWe've helped similar companies scale their operations by 40% within 6 months.\n\nWould you be interested in a brief conversation about how we might help accelerate your growth?\n\nBest Regards,\nJohn Doe"}

REMEMBER: 60-80 words total, conversational tone, clear value proposition, end with "Best Regards, John Doe", and NEVER use placeholders or incomplete text.`
      };

      const response = await this.llmService.completion({
        messages: [
          systemMessage,
          { role: 'user', content: `Generate a sales email about: ${prompt}` }
        ],
        model: 'llama3-8b-8192',
        maxTokens: 400,
        temperature: 0.7,
        responseFormat: { type: "json_object" }
      });

      try {
        const emailData = JSON.parse(response.content);
        
        // Clean and validate the generated content
        const cleanSubject = this.cleanText(emailData.subject || 'Business opportunity');
        const cleanBody = this.cleanText(emailData.body || '');
        
        // If the AI generated malformed content or placeholders, use fallback
        if (cleanBody.includes('generate a') || cleanBody.includes('sales email about:') || 
            cleanBody.includes('[') || cleanBody.includes(']') || cleanBody.includes('...')) {
          console.log('AI generated malformed content or placeholders, using fallback');
          return this.generateFallbackEmail(prompt);
        }
        
        // Validate word count (should be 60-80 words)
        const wordCount = this.countWords(cleanBody);
        if (wordCount < 50 || wordCount > 100) {
          // If too short or too long, regenerate with adjusted instructions
          return await this.generateAdjustedEmail(prompt, recipientInfo, wordCount);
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
      console.error('Sales assistant failed:', error);
      return this.generateFallbackEmail(prompt);
    }
  }

  async generateEmailStream(prompt, recipientInfo = null, onChunk = null) {
    try {
      const businessContext = recipientInfo ? 
        `RECIPIENT CONTEXT: ${recipientInfo}` : 
        'RECIPIENT CONTEXT: General business contact';

      const systemMessage = {
        role: 'system',
        content: `You are a Sales Assistant. Generate a sales email about: ${prompt}

Requirements:
- 60-80 words total
- Professional but friendly tone
- Clear value proposition
- End with "Best Regards, John Doe"
- No placeholders or incomplete text

${businessContext}

Start generating the email now:`
      };

      // Send initial chunk
      if (onChunk) {
        onChunk('Generating sales email...\n\n');
      }

      const stream = await this.llmService.streamCompletion({
        messages: [
          systemMessage,
          { role: 'user', content: `Generate a sales email about: ${prompt}` }
        ],
        model: 'llama3-8b-8192',
        maxTokens: 400,
        temperature: 0.7
      });

      let fullContent = '';
      const reader = stream.getReader();
      const decoder = new TextDecoder();

      try {
        while (true) {
          const { done, value } = await reader.read();
          
          if (done) break;
          
          const chunk = decoder.decode(value);
          fullContent += chunk;
          
          if (onChunk) {
            onChunk(chunk);
          }
        }
      } finally {
        reader.releaseLock();
      }

      // Parse the streamed content and return structured email
      try {
        const emailData = JSON.parse(fullContent);
        return {
          subject: this.cleanText(emailData.subject || 'Business opportunity'),
          body: this.cleanText(emailData.body || fullContent)
        };
      } catch (parseError) {
        // If JSON parsing fails, create a structured email from the streamed content
        return {
          subject: 'Business opportunity',
          body: this.cleanText(fullContent)
        };
      }
    } catch (error) {
      console.error('Sales assistant streaming failed:', error);
      return this.generateFallbackEmail(prompt);
    }
  }

  async generateAdjustedEmail(prompt, recipientInfo, currentWordCount) {
    const targetWords = currentWordCount < 50 ? 'longer (80-100 words)' : 'shorter (60-80 words)';
    
    const systemMessage = {
      role: 'system',
      content: `Generate a ${targetWords} sales email. Focus on value + call-to-action. End with "Best Regards, John Doe". NEVER use placeholders or brackets. Return JSON: {"subject": "...", "body": "..."}`
    };

    try {
      const response = await this.llmService.completion({
        messages: [
          systemMessage,
          { role: 'user', content: `Generate a ${targetWords} sales email about: ${prompt}` }
        ],
        model: 'llama3-8b-8192',
        maxTokens: 300,
        temperature: 0.5,
        responseFormat: { type: "json_object" }
      });

      const emailData = JSON.parse(response.content);
      return {
        subject: emailData.subject || 'Business opportunity',
        body: emailData.body || 'Hi there,\n\nI would like to discuss a business opportunity with you.\n\nBest Regards,\nJohn Doe'
      };
    } catch (error) {
      return this.generateFallbackEmail(prompt);
    }
  }

  cleanText(text) {
    // Remove any malformed content, system instructions, or placeholders
    return text
      .replace(/generate a.*?about:/gi, '')
      .replace(/sales email about:/gi, '')
      .replace(/\[.*?\]/g, '') // Remove brackets and content inside
      .replace(/\.\.\./g, '') // Remove ellipsis
      .replace(/\n\s*\n/g, '\n\n') // Clean up extra line breaks
      .trim();
  }

  generateFallbackEmail(prompt) {
    // Generate a specific, complete email without placeholders
    const lowerPrompt = prompt.toLowerCase();
    
    let subject = '';
    let body = '';
    
    if (lowerPrompt.includes('partnership') || lowerPrompt.includes('collaboration')) {
      subject = 'Partnership opportunity discussion';
      body = `Hi there,\n\nI came across your company and was impressed with your innovative approach to business.\n\nWe've helped similar companies increase their market reach by 35% through strategic partnerships.\n\nWould you be interested in a brief conversation about potential collaboration opportunities?\n\nBest Regards,\nJohn Doe`;
    } else if (lowerPrompt.includes('growth') || lowerPrompt.includes('expansion')) {
      subject = 'Business growth opportunity';
      body = `Hi there,\n\nI noticed your company's success in the market and wanted to reach out.\n\nWe've developed strategies that have helped similar businesses grow revenue by 40% within 8 months.\n\nWould you be open to discussing how our approach could benefit your business?\n\nBest Regards,\nJohn Doe`;
    } else {
      subject = 'Business opportunity discussion';
      body = `Hi there,\n\nI would like to discuss ${prompt} with you.\n\nWe have some exciting opportunities that could significantly benefit your business operations.\n\nWould you be interested in learning more about our solutions?\n\nBest Regards,\nJohn Doe`;
    }
    
    return { subject, body };
  }

  countWords(text) {
    return text.trim().split(/\s+/).length;
  }
}
