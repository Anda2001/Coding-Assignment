import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  IconButton,
  Tooltip
} from '@mui/material';
import { Send as SendIcon, AutoAwesome as AIIcon, Close as CloseIcon } from '@mui/icons-material';

const ComposeEmail = ({ open, onClose, onSend, onAIGenerate }) => {
  const [formData, setFormData] = useState({
    to: '',
    cc: '',
    bcc: '',
    subject: '',
    body: ''
  });

  const handleChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.to && formData.subject && formData.body) {
      onSend(formData);
      setFormData({ to: '', cc: '', bcc: '', subject: '', body: '' });
      onClose();
    }
  };

  const handleAIGenerate = () => {
    onAIGenerate();
  };

  const handleClose = () => {
    setFormData({ to: '', cc: '', bcc: '', subject: '', body: '' });
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { height: '80vh' }
      }}
    >
      <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">Compose Email</Typography>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ pt: 1 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="To"
              value={formData.to}
              onChange={handleChange('to')}
              required
              fullWidth
              size="small"
            />
            
            <TextField
              label="CC"
              value={formData.cc}
              onChange={handleChange('cc')}
              fullWidth
              size="small"
            />
            
            <TextField
              label="BCC"
              value={formData.bcc}
              onChange={handleChange('bcc')}
              fullWidth
              size="small"
            />
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TextField
                label="Subject"
                value={formData.subject}
                onChange={handleChange('subject')}
                required
                fullWidth
                size="small"
              />
              <Tooltip title="AI-powered email generation">
                <IconButton 
                  onClick={handleAIGenerate}
                  color="primary"
                  sx={{ 
                    backgroundColor: 'primary.light',
                    '&:hover': { backgroundColor: 'primary.main' }
                  }}
                >
                  <AIIcon />
                </IconButton>
              </Tooltip>
            </Box>
            
            <TextField
              label="Body"
              value={formData.body}
              onChange={handleChange('body')}
              required
              fullWidth
              multiline
              rows={12}
              sx={{ flex: 1 }}
            />
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} color="inherit">
            Cancel
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            endIcon={<SendIcon />}
            disabled={!formData.to || !formData.subject || !formData.body}
          >
            Send
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ComposeEmail;
