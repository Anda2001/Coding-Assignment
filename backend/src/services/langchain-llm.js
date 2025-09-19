import { Groq } from '@langchain/groq';
import { ChatGroq } from '@langchain/groq';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { RunnableSequence } from '@langchain/core/runnables';
import { config } from '../config.js';

export class LangChainLLMService {
  constructor() {
    this.model = new ChatGroq({
      apiKey: config.groq.apiKey,
      model: 'llama3-8b-8192',
      temperature: 0.7,
      maxTokens: 400,
    });
    
    this.parser = new StringOutputParser();
  }

  async completion(config) {
    try {
      const { messages, temperature, maxTokens } = config;
      
      const chain = RunnableSequence.from([
        this.model.bind({
          temperature: temperature || 0.7,
          maxTokens: maxTokens || 400,
        }),
        this.parser,
      ]);

      const result = await chain.invoke({
        messages: messages.map(msg => {
          if (msg.role === 'system') {
            return new SystemMessage(msg.content);
          } else {
            return new HumanMessage(msg.content);
          }
        })
      });

      return { content: result };
    } catch (error) {
      console.error('LangChain completion failed:', error);
      throw error;
    }
  }

  async streamCompletion(config) {
    try {
      const { messages, temperature, maxTokens } = config;
      
      const chain = RunnableSequence.from([
        this.model.bind({
          temperature: temperature || 0.7,
          maxTokens: maxTokens || 400,
        }),
        this.parser,
      ]);

      const stream = await chain.stream({
        messages: messages.map(msg => {
          if (msg.role === 'system') {
            return new SystemMessage(msg.content);
          } else {
            return new HumanMessage(msg.content);
          }
        })
      });

      return stream;
    } catch (error) {
      console.error('LangChain streaming failed:', error);
      throw error;
    }
  }
}

