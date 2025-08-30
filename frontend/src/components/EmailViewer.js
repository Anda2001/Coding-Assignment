import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Divider,
  Chip,
  Stack
} from '@mui/material';
import { Email as EmailIcon } from '@mui/icons-material';

const EmailViewer = ({ email }) => {
  if (!email) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          color: 'text.secondary'
        }}
      >
        <EmailIcon sx={{ fontSize: 64, mb: 2 }} />
        <Typography variant="h6">Select an email to view</Typography>
        <Typography variant="body2">Choose an email from the sidebar to read its content</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, height: '100%', overflow: 'auto' }}>
      <Paper elevation={1} sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" sx={{ mb: 2, fontWeight: 'bold' }}>
            {email.subject}
          </Typography>
          
          <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">
                To:
              </Typography>
              <Typography variant="body1" sx={{ ml: 1 }}>
                {email.to}
              </Typography>
            </Box>
            
            {email.cc && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  CC:
                </Typography>
                <Typography variant="body1" sx={{ ml: 1 }}>
                  {email.cc}
                </Typography>
              </Box>
            )}
            
            {email.bcc && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  BCC:
                </Typography>
                <Typography variant="body1" sx={{ ml: 1 }}>
                  {email.bcc}
                </Typography>
              </Box>
            )}
          </Stack>
          
          <Typography variant="caption" color="text.secondary">
            {new Date(email.created_at).toLocaleString()}
          </Typography>
        </Box>
        
        <Divider sx={{ mb: 3 }} />
        
        <Box>
          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
            {email.body}
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default EmailViewer;
