import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  Alert,
  CircularProgress,
  Chip
} from '@mui/material';
import { Send, SmartToy } from '@mui/icons-material';

const ComposeEmail = ({ open, onClose, onSend, aiGeneratedContent }) => {
  const [formData, setFormData] = useState({
    to: '',
    cc: '',
    bcc: '',
    subject: '',
    body: ''
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  useEffect(() => {
    if (aiGeneratedContent) {
      setFormData(prev => ({
        ...prev,
        subject: aiGeneratedContent.subject || '',
        body: aiGeneratedContent.body || ''
      }));
    }
  }, [aiGeneratedContent]);

  const handleInputChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSend(formData);
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      to: '',
      cc: '',
      bcc: '',
      subject: '',
      body: ''
    });
    setStreamingContent('');
    setIsStreaming(false);
    onClose();
  };

  const handleAIGenerate = async () => {
    if (!formData.subject.trim()) {
      alert('Please enter a subject first to generate AI content');
      return;
    }

    setIsGenerating(true);
    setIsStreaming(true);
    setStreamingContent('');

    try {
      const response = await fetch('http://localhost:3001/api/ai/generate-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: formData.subject,
          recipientInfo: formData.to,
          stream: true
        }),
      });

      if (!response.ok) {
        throw new Error('AI generation failed');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            
            if (data === '[DONE]') {
              setIsStreaming(false);
              break;
            }
            
            try {
              const parsed = JSON.parse(data);
              
              if (parsed.type === 'chunk') {
                // Only show body content in streaming, not subject
                setStreamingContent(prev => prev + parsed.content);
              } else if (parsed.type === 'complete') {
                // Properly map subject and body from the complete response
                setFormData(prev => ({
                  ...prev,
                  subject: parsed.data.subject || prev.subject,
                  body: parsed.data.body || prev.body
                }));
                setIsStreaming(false);
                setStreamingContent(''); // Clear streaming content
              } else if (parsed.type === 'error') {
                console.error('AI Error:', parsed.error);
                setIsStreaming(false);
              }
            } catch (parseError) {
              // Skip malformed JSON
            }
          }
        }
      }
    } catch (error) {
      console.error('Streaming failed:', error);
      setIsStreaming(false);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <Typography variant="h6">Compose Email</Typography>
          {aiGeneratedContent && (
            <Chip 
              label="AI Generated" 
              color="primary" 
              size="small" 
              icon={<SmartToy />}
            />
          )}
        </Box>
      </DialogTitle>
      
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              label="To"
              value={formData.to}
              onChange={handleInputChange('to')}
              required
              fullWidth
            />
            
            <TextField
              label="CC"
              value={formData.cc}
              onChange={handleInputChange('cc')}
              fullWidth
            />
            
            <TextField
              label="BCC"
              value={formData.bcc}
              onChange={handleInputChange('bcc')}
              fullWidth
            />
            
            <TextField
              label="Subject"
              value={formData.subject}
              onChange={handleInputChange('subject')}
              required
              fullWidth
            />
            
            <Box>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <Button
                  variant="outlined"
                  startIcon={<SmartToy />}
                  onClick={handleAIGenerate}
                  disabled={isGenerating || !formData.subject.trim()}
                  size="small"
                >
                  {isGenerating ? 'Generating...' : 'AI ✨'}
                </Button>
                {isStreaming && (
                  <Box display="flex" alignItems="center" gap={1}>
                    <CircularProgress size={16} />
                    <Typography variant="caption" color="textSecondary">
                      Streaming AI content...
                    </Typography>
                  </Box>
                )}
              </Box>
              
              {streamingContent && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    <strong>AI is generating:</strong>
                  </Typography>
                  <Box 
                    component="pre" 
                    sx={{ 
                      whiteSpace: 'pre-wrap', 
                      fontFamily: 'inherit',
                      fontSize: '0.875rem',
                      margin: 0,
                      padding: 1,
                      backgroundColor: 'rgba(0,0,0,0.04)',
                      borderRadius: 1
                    }}
                  >
                    {streamingContent}
                  </Box>
                </Alert>
              )}
              
              <TextField
                label="Body"
                value={formData.body}
                onChange={handleInputChange('body')}
                required
                multiline
                rows={8}
                fullWidth
              />
            </Box>
          </Box>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button 
            type="submit" 
            variant="contained" 
            startIcon={<Send />}
            disabled={isGenerating || isStreaming}
          >
            Send
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ComposeEmail;
