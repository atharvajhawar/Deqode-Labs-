'use client';

import React, { useState, useEffect } from 'react';
import { Box, Grid, useMediaQuery, useTheme } from '@mui/material';
import { useRouter } from 'next/navigation';
import ChatInterface from '@/components/chat/ChatInterface';
import ThreadSidebar from '@/components/chat/ThreadSidebar';
import { threadsAPI } from '@/lib/api';

export default function ChatPage() {
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [threads, setThreads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);

  useEffect(() => {
    // Check auth
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login');
      return;
    }

    loadThreads();
  }, [router]);

  const loadThreads = async () => {
    try {
      const data = await threadsAPI.list();
      setThreads(data.threads);

      // Select first thread if available
      if (data.threads.length > 0 && !selectedThreadId) {
        setSelectedThreadId(data.threads[0].id);
      }
    } catch (error) {
      console.error('Error loading threads:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNewThread = async (title: string) => {
    try {
      const newThread = await threadsAPI.create(title, 'New research thread');
      setThreads([newThread, ...threads]);
      setSelectedThreadId(newThread.id);
    } catch (error) {
      console.error('Error creating thread:', error);
    }
  };

  const handleDeleteThread = async (id: string) => {
    try {
      await threadsAPI.delete(id);
      setThreads(threads.filter((t) => t.id !== id));
      if (selectedThreadId === id) {
        setSelectedThreadId(threads.length > 1 ? threads[0].id : null);
      }
    } catch (error) {
      console.error('Error deleting thread:', error);
    }
  };

  if (loading) {
    return <Box>Loading...</Box>;
  }

  return (
    <Box sx={{ height: '100vh', display: 'flex', overflow: 'hidden' }}>
      <ThreadSidebar
        threads={threads}
        selectedThreadId={selectedThreadId}
        onSelectThread={setSelectedThreadId}
        onNewThread={handleNewThread}
        onDeleteThread={handleDeleteThread}
        open={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      <Box
        sx={{
          flexGrow: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {selectedThreadId ? (
          <ChatInterface
            threadId={selectedThreadId}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          />
        ) : (
          <Box
            sx={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Box sx={{ textAlign: 'center' }}>
              <h2>No thread selected</h2>
              <p>Select a thread or create a new one to start chatting</p>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}
