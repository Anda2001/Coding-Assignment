import EmailDB from '../db/index.js';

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
}
