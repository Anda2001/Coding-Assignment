import React, { useState, useEffect } from 'react';
import {
  Box,
  CssBaseline,
  ThemeProvider,
  createTheme,
  Fab,
  Snackbar,
  Alert
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import EmailSidebar from '../components/EmailSidebar';
import EmailViewer from '../components/EmailViewer';
import ComposeEmail from '../components/ComposeEmail';
import AIPromptModal from '../components/AIPromptModal';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

export default function Home() {
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [aiPromptOpen, setAiPromptOpen] = useState(false);
  const [isAIGenerating, setIsAIGenerating] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Fetch emails from backend
  const fetchEmails = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/emails');
      const result = await response.json();
      if (result.success) {
        setEmails(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch emails:', error);
      showSnackbar('Failed to fetch emails', 'error');
    }
  };

  // Send email
  const handleSendEmail = async (emailData) => {
    try {
      const response = await fetch('http://localhost:3001/api/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailData),
      });
      
      const result = await response.json();
      if (result.success) {
        showSnackbar('Email sent successfully!', 'success');
        fetchEmails(); // Refresh the email list
      } else {
        showSnackbar(result.error || 'Failed to send email', 'error');
      }
    } catch (error) {
      console.error('Failed to send email:', error);
      showSnackbar('Failed to send email', 'error');
    }
  };

  // AI email generation
  const handleAIGenerate = async (prompt) => {
    setIsAIGenerating(true);
    setAiPromptOpen(false);
    
    try {
      // For now, we'll simulate AI generation with a simple response
      // In a real implementation, this would call your LLM service
      const aiResponse = await simulateAIGeneration(prompt);
      
      // Open compose dialog with AI-generated content
      setComposeOpen(true);
      // You would need to pass this data to the compose dialog
      // For now, we'll just show a success message
      showSnackbar('AI email generated! Check the compose dialog.', 'success');
    } catch (error) {
      console.error('AI generation failed:', error);
      showSnackbar('AI generation failed', 'error');
    } finally {
      setIsAIGenerating(false);
    }
  };

  // Simulate AI generation (replace with actual LLM service call)
  const simulateAIGeneration = async (prompt) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Simple logic to determine email type based on prompt
    const lowerPrompt = prompt.toLowerCase();
    let subject, body;
    
    if (lowerPrompt.includes('meeting') || lowerPrompt.includes('schedule')) {
      subject = 'Meeting Request';
      body = `Hi there,\n\nI hope this email finds you well. I would like to schedule a meeting to discuss ${prompt}.\n\nPlease let me know what time works best for you.\n\nBest regards`;
    } else if (lowerPrompt.includes('follow') || lowerPrompt.includes('check')) {
      subject = 'Follow-up';
      body = `Hi there,\n\nI hope you're doing well. I wanted to follow up on ${prompt}.\n\nPlease let me know if you need any additional information.\n\nBest regards`;
    } else {
      subject = 'Email';
      body = `Hi there,\n\n${prompt}\n\nBest regards`;
    }
    
    return { subject, body };
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleEmailSelect = (email) => {
    setSelectedEmail(email);
  };

  const handleComposeClick = () => {
    setComposeOpen(true);
  };

  const handleAIClick = () => {
    setAiPromptOpen(true);
  };

  // Load emails on component mount
  useEffect(() => {
    fetchEmails();
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', height: '100vh' }}>
        {/* Sidebar */}
        <Box sx={{ 
          width: 300, 
          borderRight: 1, 
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <Box sx={{ 
            p: 2, 
            borderBottom: 1, 
            borderColor: 'divider',
            backgroundColor: 'background.paper'
          }}>
            <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Emails</h2>
          </Box>
          <Box sx={{ flex: 1, overflow: 'hidden' }}>
            <EmailSidebar
              emails={emails}
              selectedEmailId={selectedEmail?.id}
              onEmailSelect={handleEmailSelect}
            />
          </Box>
        </Box>

        {/* Main Content */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <EmailViewer email={selectedEmail} />
        </Box>

        {/* Compose FAB */}
        <Fab
          color="primary"
          aria-label="compose"
          onClick={handleComposeClick}
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
          }}
        >
          <AddIcon />
        </Fab>

        {/* Compose Email Dialog */}
        <ComposeEmail
          open={composeOpen}
          onClose={() => setComposeOpen(false)}
          onSend={handleSendEmail}
          onAIGenerate={handleAIClick}
        />

        {/* AI Prompt Modal */}
        <AIPromptModal
          open={aiPromptOpen}
          onClose={() => setAiPromptOpen(false)}
          onGenerate={handleAIGenerate}
          isLoading={isAIGenerating}
        />

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          <Alert 
            onClose={() => setSnackbar({ ...snackbar, open: false })} 
            severity={snackbar.severity}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}
