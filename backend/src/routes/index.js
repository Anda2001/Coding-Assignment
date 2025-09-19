import EmailDB from '../db/index.js';
import EmailLLMService from '../services/llm-service.js';

const emailLLMService = new EmailLLMService();

export default async function routes(fastify, options) {
  fastify.get('/ping', async (request, reply) => {
    return 'pong\n';
  });

  // Get all emails
  fastify.get('/api/emails', async (request, reply) => {
    try {
      const emails = await EmailDB.getAllEmails();
      return { success: true, data: emails };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to fetch emails' });
    }
  });

  // Get email by ID
  fastify.get('/api/emails/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      const email = await EmailDB.getEmailById(id);
      
      if (!email) {
        return reply.status(404).send({ success: false, error: 'Email not found' });
      }
      
      return { success: true, data: email };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to fetch email' });
    }
  });

  // Create new email
  fastify.post('/api/emails', async (request, reply) => {
    try {
      const { to, cc, bcc, subject, body } = request.body;
      
      if (!to || !subject || !body) {
        return reply.status(400).send({ 
          success: false, 
          error: 'To, subject, and body are required' 
        });
      }

      const emailData = {
        to,
        cc: cc || null,
        bcc: bcc || null,
        subject,
        body
      };

      const newEmail = await EmailDB.createEmail(emailData);
      return reply.status(201).send({ success: true, data: newEmail });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to create email' });
    }
  });

  // Update email
  fastify.put('/api/emails/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      const { to, cc, bcc, subject, body } = request.body;
      
      const email = await EmailDB.getEmailById(id);
      if (!email) {
        return reply.status(404).send({ success: false, error: 'Email not found' });
      }

      const updateData = {};
      if (to !== undefined) updateData.to = to;
      if (cc !== undefined) updateData.cc = cc;
      if (bcc !== undefined) updateData.bcc = bcc;
      if (subject !== undefined) updateData.subject = subject;
      if (body !== undefined) updateData.body = body;

      const updatedEmail = await EmailDB.updateEmail(id, updateData);
      return { success: true, data: updatedEmail };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to update email' });
    }
  });

  // Delete email
  fastify.delete('/api/emails/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      const email = await EmailDB.getEmailById(id);
      
      if (!email) {
        return reply.status(404).send({ success: false, error: 'Email not found' });
      }

      await EmailDB.deleteEmail(id);
      return { success: true, message: 'Email deleted successfully' };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to delete email' });
    }
  });

  // AI Email Generation (Streaming)
  fastify.post('/api/ai/generate-email', async (request, reply) => {
    try {
      const { prompt, recipientInfo, stream = false } = request.body;
      
      if (!prompt) {
        return reply.status(400).send({ 
          success: false, 
          error: 'Prompt is required' 
        });
      }

      // If streaming is requested, use SSE
      if (stream) {
        reply.raw.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Cache-Control'
        });

        try {
          const result = await emailLLMService.generateEmailStream(prompt, recipientInfo, (chunk) => {
            reply.raw.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`);
          });

          if (result.success) {
            reply.raw.write(`data: ${JSON.stringify({ type: 'complete', data: result.data })}\n\n`);
          } else {
            reply.raw.write(`data: ${JSON.stringify({ type: 'error', error: result.error })}\n\n`);
          }
        } catch (error) {
          reply.raw.write(`data: ${JSON.stringify({ type: 'error', error: 'Streaming failed' })}\n\n`);
        }

        reply.raw.write('data: [DONE]\n\n');
        reply.raw.end();
        return;
      }

      // Non-streaming fallback
      const result = await emailLLMService.generateEmail(prompt, recipientInfo);
      
      if (result.success) {
        return { success: true, data: result.data };
      } else {
        return reply.status(500).send({ 
          success: false, 
          error: result.error || 'AI generation failed' 
        });
      }
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false, 
        error: 'Failed to generate AI email' 
      });
    }
  });

  // Streaming endpoint for real-time AI generation
  fastify.get('/api/ai/stream-email', async (request, reply) => {
    const { prompt, recipientInfo } = request.query;
    
    if (!prompt) {
      return reply.status(400).send({ 
        success: false, 
        error: 'Prompt is required' 
      });
    }

    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control'
    });

    try {
      const result = await emailLLMService.generateEmailStream(prompt, recipientInfo, (chunk) => {
        reply.raw.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`);
      });

      if (result.success) {
        reply.raw.write(`data: ${JSON.stringify({ type: 'complete', data: result.data })}\n\n`);
      } else {
        reply.raw.write(`data: ${JSON.stringify({ type: 'error', error: result.error })}\n\n`);
      }
    } catch (error) {
      reply.raw.write(`data: ${JSON.stringify({ type: 'error', error: 'Streaming failed' })}\n\n`);
    }

    reply.raw.write('data: [DONE]\n\n');
    reply.raw.end();
  });
}
