import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
  Box,
  CircularProgress
} from '@mui/material';
import { AutoAwesome as AIIcon } from '@mui/icons-material';

const AIPromptModal = ({ open, onClose, onGenerate, isLoading }) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim()) {
      onGenerate(prompt.trim());
      setPrompt('');
    }
  };

  const handleClose = () => {
    setPrompt('');
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <AIIcon color="primary" />
        AI Email Generation
      </DialogTitle>
      
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
            Describe what you want the email to be about. For example: "Meeting request for Tuesday" or "Follow-up on our conversation"
          </Typography>
          
          <TextField
            label="What should this email be about?"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            required
            fullWidth
            multiline
            rows={3}
            placeholder="e.g., Meeting request for Tuesday"
            disabled={isLoading}
          />
        </DialogContent>
        
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} color="inherit" disabled={isLoading}>
            Cancel
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            disabled={!prompt.trim() || isLoading}
            startIcon={isLoading ? <CircularProgress size={16} /> : <AIIcon />}
          >
            {isLoading ? 'Generating...' : 'Generate Email'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AIPromptModal;
