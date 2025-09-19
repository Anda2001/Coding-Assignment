import { EmailWorkflowService } from './email-workflow.js';

class EmailLLMService {
  constructor() {
    this.workflowService = new EmailWorkflowService();
  }

  async generateEmail(prompt, recipientInfo = null) {
    try {
      return await this.workflowService.generateEmail(prompt, recipientInfo);
    } catch (error) {
      console.error('AI email generation failed:', error);
      return {
        success: false,
        error: 'Failed to generate email content'
      };
    }
  }

  async generateEmailStream(prompt, recipientInfo = null, onChunk = null) {
    try {
      return await this.workflowService.generateEmailStream(prompt, recipientInfo, onChunk);
    } catch (error) {
      console.error('AI email streaming failed:', error);
      return {
        success: false,
        error: 'Failed to generate email content'
      };
    }
  }
}

export default EmailLLMService;
