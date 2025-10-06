'use client';

import React, { useState } from 'react';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  IconButton,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
} from '@mui/material';
import { Add, Delete, Logout } from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { authAPI } from '@/lib/api';

interface ThreadSidebarProps {
  threads: any[];
  selectedThreadId: string | null;
  onSelectThread: (id: string) => void;
  onNewThread: (title: string) => void;
  onDeleteThread: (id: string) => void;
  open: boolean;
  onToggle: () => void;
}

export default function ThreadSidebar({
  threads,
  selectedThreadId,
  onSelectThread,
  onNewThread,
  onDeleteThread,
  open,
  onToggle,
}: ThreadSidebarProps) {
  const router = useRouter();
  const [newThreadDialog, setNewThreadDialog] = useState(false);
  const [newThreadTitle, setNewThreadTitle] = useState('');

  const handleCreateThread = () => {
    if (newThreadTitle.trim()) {
      onNewThread(newThreadTitle.trim());
      setNewThreadTitle('');
      setNewThreadDialog(false);
    }
  };

  const handleLogout = () => {
    authAPI.logout();
    router.push('/auth/login');
  };

  const drawerContent = (
    <Box sx={{ width: 280, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Research Threads
        </Typography>
        <Button
          fullWidth
          variant="contained"
          startIcon={<Add />}
          onClick={() => setNewThreadDialog(true)}
        >
          New Thread
        </Button>
      </Box>

      <Divider />

      <List sx={{ flexGrow: 1, overflow: 'auto', p: 0 }}>
        {threads.map((thread) => (
          <ListItem
            key={thread.id}
            secondaryAction={
              <IconButton
                edge="end"
                aria-label="delete"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteThread(thread.id);
                }}
              >
                <Delete fontSize="small" />
              </IconButton>
            }
            disablePadding
          >
            <ListItemButton
              selected={thread.id === selectedThreadId}
              onClick={() => onSelectThread(thread.id)}
            >
              <ListItemText
                primary={thread.title}
                secondary={`${thread._count?.messages || 0} messages`}
                primaryTypographyProps={{
                  noWrap: true,
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Divider />

      <Box sx={{ p: 2 }}>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<Logout />}
          onClick={handleLogout}
        >
          Logout
        </Button>
      </Box>

      <Dialog open={newThreadDialog} onClose={() => setNewThreadDialog(false)}>
        <DialogTitle>Create New Thread</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Thread Title"
            value={newThreadTitle}
            onChange={(e) => setNewThreadTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleCreateThread();
              }
            }}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewThreadDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateThread} variant="contained">
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );

  return (
    <Drawer
      variant="persistent"
      anchor="left"
      open={open}
      sx={{
        '& .MuiDrawer-paper': {
          width: 280,
          boxSizing: 'border-box',
          position: 'relative',
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}
