import React from 'react';
import {
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Typography,
  Box,
  Divider
} from '@mui/material';
import { Email as EmailIcon } from '@mui/icons-material';

const EmailSidebar = ({ emails, selectedEmailId, onEmailSelect }) => {
  if (!emails || emails.length === 0) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          No emails yet
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', height: '100%', overflow: 'auto' }}>
      <List sx={{ p: 0 }}>
        {emails.map((email, index) => (
          <React.Fragment key={email.id}>
            <ListItem disablePadding>
              <ListItemButton
                selected={selectedEmailId === email.id}
                onClick={() => onEmailSelect(email)}
                sx={{
                  '&.Mui-selected': {
                    backgroundColor: 'primary.light',
                    '&:hover': {
                      backgroundColor: 'primary.light',
                    },
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                  <EmailIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      variant="subtitle2"
                      noWrap
                      sx={{ fontWeight: 'bold' }}
                    >
                      {email.to}
                    </Typography>
                    <Typography
                      variant="body2"
                      noWrap
                      color="text.primary"
                    >
                      {email.subject}
                    </Typography>
                    <Typography
                      variant="caption"
                      noWrap
                      color="text.secondary"
                    >
                      {new Date(email.created_at).toLocaleDateString()}
                    </Typography>
                  </Box>
                </Box>
              </ListItemButton>
            </ListItem>
            {index < emails.length - 1 && <Divider />}
          </React.Fragment>
        ))}
      </List>
    </Box>
  );
};

export default EmailSidebar;
