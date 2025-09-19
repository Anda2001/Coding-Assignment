import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Box, 
  Typography, 
  Button, 
  Snackbar, 
  Alert,
  Paper,
  Grid
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import EmailSidebar from '../components/EmailSidebar';
import EmailViewer from '../components/EmailViewer';
import ComposeEmail from '../components/ComposeEmail';
import styles from '../styles/Home.module.css';

export default function Home() {
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchEmails();
  }, []);

  const fetchEmails = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/emails');
      if (response.ok) {
        const data = await response.json();
        setEmails(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch emails:', error);
      showSnackbar('Failed to fetch emails', 'error');
    }
  };

  const handleSendEmail = async (emailData) => {
    try {
      const response = await fetch('http://localhost:3001/api/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailData),
      });

      if (response.ok) {
        const newEmail = await response.json();
        setEmails(prev => [newEmail.data, ...prev]);
        showSnackbar('Email sent successfully!', 'success');
        fetchEmails(); // Refresh the list
      } else {
        throw new Error('Failed to send email');
      }
    } catch (error) {
      console.error('Failed to send email:', error);
      showSnackbar('Failed to send email', 'error');
    }
  };

  const handleComposeClick = () => {
    setComposeOpen(true);
  };

  const handleComposeClose = () => {
    setComposeOpen(false);
  };

  const handleEmailSelect = (email) => {
    setSelectedEmail(email);
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <div className={styles.container}>
      <Container maxWidth="xl" sx={{ height: '100vh', py: 2 }}>
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          {/* Header */}
          <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
              Email App
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleComposeClick}
              sx={{ borderRadius: 2 }}
            >
              Compose
            </Button>
          </Box>

          {/* Main Content */}
          <Box sx={{ flex: 1, display: 'flex', gap: 2 }}>
            {/* Sidebar */}
            <Paper 
              elevation={2} 
              sx={{ 
                width: 300, 
                height: '100%',
                overflow: 'hidden',
                borderRadius: 2
              }}
            >
              <EmailSidebar 
                emails={emails} 
                onEmailSelect={handleEmailSelect}
                selectedEmail={selectedEmail}
              />
            </Paper>

            {/* Main Content Area */}
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              {selectedEmail ? (
                <Paper elevation={2} sx={{ flex: 1, borderRadius: 2 }}>
                  <EmailViewer email={selectedEmail} />
                </Paper>
              ) : (
                <Paper 
                  elevation={2} 
                  sx={{ 
                    flex: 1, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    borderRadius: 2
                  }}
                >
                  <Box textAlign="center">
                    <Typography variant="h6" color="textSecondary" gutterBottom>
                      Welcome to Email App
                    </Typography>
                    <Typography variant="body1" color="textSecondary">
                      Select an email from the sidebar or compose a new one
                    </Typography>
                  </Box>
                </Paper>
              )}
            </Box>
          </Box>
        </Box>
      </Container>

      {/* Compose Dialog */}
      <ComposeEmail
        open={composeOpen}
        onClose={handleComposeClose}
        onSend={handleSendEmail}
      />

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleSnackbarClose} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
