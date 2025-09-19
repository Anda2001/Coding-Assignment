export class LLMService {
  constructor() {
    this.baseUrl = 'https://api.groq.com/openai/v1';
    this.apiKey = process.env.GROQ_API_KEY;
  }

  async completion(config) {
    try {
      const { messages, model = 'llama3-8b-8192', maxTokens = 500, temperature = 0.7, responseFormat } = config;

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: model,
          messages: messages,
          max_tokens: maxTokens,
          temperature: temperature,
          response_format: responseFormat,
        }),
      });

      if (!response.ok) {
        throw new Error(`Groq API error: ${response.status}`);
      }

      const data = await response.json();
      return {
        content: data.choices[0].message.content,
        usage: data.usage
      };
    } catch (error) {
      console.error('Groq API call failed:', error);
      throw new Error('Failed to generate AI response');
    }
  }

  async streamCompletion(config) {
    try {
      const { messages, model = 'llama3-8b-8192', maxTokens = 500, temperature = 0.7 } = config;

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: model,
          messages: messages,
          max_tokens: maxTokens,
          temperature: temperature,
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`Groq API error: ${response.status}`);
      }

      return response.body;
    } catch (error) {
      console.error('Groq streaming failed:', error);
      throw new Error('Failed to stream AI response');
    }
  }
}
