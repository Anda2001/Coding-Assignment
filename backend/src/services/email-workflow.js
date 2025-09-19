import { StateGraph, END } from '@langchain/langgraph';
import { ChatGroq } from '@langchain/groq';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { config } from '../config.js';

export class EmailWorkflowService {
  constructor() {
    this.model = new ChatGroq({
      apiKey: config.groq.apiKey,
      model: 'llama-3.1-8b-instant',
      temperature: 0.7,
      maxTokens: 400,
    });
    
    this.parser = new StringOutputParser();
    this.workflow = this.createWorkflow();
  }

  createWorkflow() {
    // Create the workflow graph with proper state schema
    const workflow = new StateGraph({
      channels: {
        prompt: {
          value: (left, right) => right || left
        },
        recipientInfo: {
          value: (left, right) => right || left
        },
        emailType: {
          value: (left, right) => right || left
        },
        subject: {
          value: (left, right) => right || left
        },
        body: {
          value: (left, right) => right || left
        },
        error: {
          value: (left, right) => right || left
        }
      }
    });

    // Add nodes for each step
    workflow.addNode('classify_email', this.classifyEmail.bind(this));
    workflow.addNode('generate_sales_email', this.generateSalesEmail.bind(this));
    workflow.addNode('generate_followup_email', this.generateFollowupEmail.bind(this));
    workflow.addNode('format_output', this.formatOutput.bind(this));

    // Define the flow with conditional routing
    workflow.addConditionalEdges('classify_email', (state) => {
      return state.emailType === 'SALES' ? 'generate_sales_email' : 'generate_followup_email';
    });
    workflow.addEdge('generate_sales_email', 'format_output');
    workflow.addEdge('generate_followup_email', 'format_output');
    workflow.addEdge('format_output', END);

    // Set entry point
    workflow.setEntryPoint('classify_email');

    // Compile the workflow
    return workflow.compile();
  }

  async classifyEmail(state) {
    try {
      const systemPrompt = `You are an expert email classification assistant. Analyze the prompt and classify it as either 'SALES' or 'FOLLOW_UP'.

Rules:
- SALES: Business opportunities, partnerships, growth, expansion, client acquisition
- FOLLOW_UP: PTO requests, meeting follow-ups, general inquiries, status updates

Return only the classification: SALES or FOLLOW_UP`;

      const messages = [
        new SystemMessage(systemPrompt),
        new HumanMessage(`Classify this email prompt: "${state.prompt}"`)
      ];

      const response = await this.model.invoke(messages);
      const classification = response.content.trim().toUpperCase();
      
      console.log(`🤖 Email Classification Result: "${classification}"`);
      
      const emailType = classification === 'SALES' ? 'SALES' : 'FOLLOW_UP';
      console.log(`📧 Using ${emailType === 'SALES' ? 'Sales Assistant' : 'Follow-up Assistant'} for email generation`);
      
      return {
        ...state,
        emailType: emailType
      };
    } catch (error) {
      return {
        ...state,
        emailType: 'FOLLOW_UP',
        error: 'Classification failed, defaulting to follow-up'
      };
    }
  }

  async generateSalesEmail(state) {
    if (state.emailType !== 'SALES') {
      return state;
    }

    console.log('💼 Sales Assistant: Generating sales email...');
    try {
      const businessContext = state.recipientInfo ? 
        `RECIPIENT CONTEXT: ${state.recipientInfo}` : 
        'RECIPIENT CONTEXT: General business contact';

      const systemPrompt = `You are a Sales Assistant. Generate a sales email with these requirements:

- 60-80 words total
- Professional but friendly tone
- Clear value proposition
- End with "Best Regards, John Doe"
- No placeholders or incomplete text
- Maximum 10-12 words per sentence

${businessContext}

Return the email in this format:
Subject: [subject line]
Body: [email body]`;

      const messages = [
        new SystemMessage(systemPrompt),
        new HumanMessage(`Generate a sales email about: ${state.prompt}`)
      ];

      const response = await this.model.invoke(messages);
      const content = response.content;
      
      // Parse the response
      const subjectMatch = content.match(/Subject:\s*(.+)/i);
      const bodyMatch = content.match(/Body:\s*([\s\S]*)/i);
      
      const result = {
        ...state,
        subject: subjectMatch ? subjectMatch[1].trim() : 'Business opportunity',
        body: bodyMatch ? bodyMatch[1].trim() : content
      };
      
      console.log(`✅ Sales Assistant: Generated email with subject "${result.subject}"`);
      return result;
    } catch (error) {
      return {
        ...state,
        error: 'Sales email generation failed'
      };
    }
  }

  async generateFollowupEmail(state) {
    if (state.emailType !== 'FOLLOW_UP') {
      return state;
    }

    console.log('📋 Follow-up Assistant: Generating follow-up email...');
    try {
      const systemPrompt = `You are a Follow-up Assistant. Generate a polite follow-up email with these requirements:

- 60-80 words total
- Professional and helpful tone
- Reference the specific context from the prompt
- End with "Best Regards, John Doe"
- No placeholders or incomplete text

Return the email in this format:
Subject: [subject line]
Body: [email body]`;

      const messages = [
        new SystemMessage(systemPrompt),
        new HumanMessage(`Generate a polite follow-up email about: ${state.prompt}`)
      ];

      const response = await this.model.invoke(messages);
      const content = response.content;
      
      // Parse the response
      const subjectMatch = content.match(/Subject:\s*(.+)/i);
      const bodyMatch = content.match(/Body:\s*([\s\S]*)/i);
      
      const result = {
        ...state,
        subject: subjectMatch ? subjectMatch[1].trim() : 'Following up',
        body: bodyMatch ? bodyMatch[1].trim() : content
      };
      
      console.log(`✅ Follow-up Assistant: Generated email with subject "${result.subject}"`);
      return result;
    } catch (error) {
      return {
        ...state,
        error: 'Follow-up email generation failed'
      };
    }
  }

  async formatOutput(state) {
    if (state.error) {
      return {
        success: false,
        error: state.error
      };
    }

    return {
      success: true,
      data: {
        subject: state.subject,
        body: state.body,
        type: state.emailType
      }
    };
  }

  async generateEmail(prompt, recipientInfo = null) {
    try {
      const initialState = {
        prompt,
        recipientInfo,
        emailType: '',
        subject: '',
        body: '',
        error: null
      };

      const result = await this.workflow.invoke(initialState);
      
      // If result has success property, it's already formatted
      if (result.success !== undefined) {
        return result;
      }
      
      // Otherwise, format the result
      return this.formatOutput(result);
    } catch (error) {
      console.error('Email workflow failed:', error);
      return {
        success: false,
        error: 'Workflow execution failed'
      };
    }
  }

  async generateEmailStream(prompt, recipientInfo = null, onChunk = null) {
    try {
      // Use the same workflow as generateEmail but with streaming
      const result = await this.generateEmail(prompt, recipientInfo);
      
      if (!result.success) {
        return result;
      }

      // Simulate streaming by sending chunks of the body content
      const bodyContent = result.data.body;
      const words = bodyContent.split(' ');
      let currentContent = '';
      
      for (const word of words) {
        currentContent += (currentContent ? ' ' : '') + word;
        if (onChunk) {
          onChunk(currentContent + ' ');
          // Small delay to simulate streaming
          await new Promise(resolve => setTimeout(resolve, 50));
        }
      }

      return result;
    } catch (error) {
      console.error('Email streaming failed:', error);
      return {
        success: false,
        error: 'Streaming failed'
      };
    }
  }
}

