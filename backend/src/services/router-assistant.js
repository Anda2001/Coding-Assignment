export class RouterAssistant {
  constructor(llmService) {
    this.llmService = llmService;
  }

  async routePrompt(prompt) {
    try {
      const systemMessage = {
        role: 'system',
        content: `You are an expert email classification assistant. Your job is to analyze email prompts and determine which specialized assistant should handle them.

CONTEXT: You are working for a professional email application that has two specialized assistants:
1. SALES ASSISTANT - For business development, sales, marketing, partnerships, and growth opportunities
2. FOLLOW_UP ASSISTANT - For checking in, reminders, status updates, and polite inquiries

CLASSIFICATION RULES:

SALES ASSISTANT should handle:
- Business proposals, partnerships, or collaborations
- Product introductions or marketing content
- Sales opportunities or business development
- Growth discussions or strategic planning
- Client acquisition or business expansion
- Keywords: sales, business, product, proposal, marketing, introduction, partnership, opportunity, growth, client, acquisition

FOLLOW_UP ASSISTANT should handle:
- PTO requests, time off, or leave inquiries
- Status updates or progress checks
- Reminders or gentle nudges
- Checking in on previous conversations
- Polite inquiries or requests for information
- Keywords: pto, time off, vacation, leave, follow up, check in, reminder, haven't heard, just checking, touch base, status, progress

ANALYSIS INSTRUCTIONS:
1. Read the user's prompt carefully
2. Identify the primary intent and context
3. Look for specific keywords and phrases
4. Consider the tone and purpose of the request
5. Classify as either SALES or FOLLOW_UP
6. Return ONLY the classification (SALES or FOLLOW_UP)

EXAMPLES:
- "pto next week" → FOLLOW_UP (time off request)
- "business partnership opportunity" → SALES (business development)
- "checking in on our discussion" → FOLLOW_UP (status update)
- "product introduction meeting" → SALES (sales/marketing)
- "haven't heard back about proposal" → FOLLOW_UP (follow-up)
- "strategic growth discussion" → SALES (business strategy)

NOTE: Both assistants will generate emails that are 60-80 words and end with "Best Regards, John Doe".`
      };

      const response = await this.llmService.completion({
        messages: [
          systemMessage,
          { role: 'user', content: `Please classify this email prompt: "${prompt}"` }
        ],
        model: 'llama3-8b-8192',
        maxTokens: 20,
        temperature: 0.1
      });

      const classification = response.content.trim().toUpperCase();
      
      // Validate classification
      if (classification === 'SALES' || classification === 'FOLLOW_UP') {
        return classification;
      }
      
      // Default to follow-up if classification is unclear
      return 'FOLLOW_UP';
    } catch (error) {
      console.error('Routing failed:', error);
      // Default to follow-up assistant
      return 'FOLLOW_UP';
    }
  }
}
