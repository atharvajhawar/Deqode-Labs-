'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Box, Paper, IconButton, AppBar, Toolbar, Typography } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';
import MessageList from './MessageList';
import ChatInput from './ChatInput';
import SourcePanel from './SourcePanel';
import { threadsAPI, messagesAPI, agentsAPI } from '@/lib/api';

interface ChatInterfaceProps {
  threadId: string;
  onToggleSidebar: () => void;
}

export default function ChatInterface({ threadId, onToggleSidebar }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<any[]>([]);
  const [sources, setSources] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [thread, setThread] = useState<any>(null);
  const [streamingMessage, setStreamingMessage] = useState('');
  const [thinkingTrace, setThinkingTrace] = useState('');

  useEffect(() => {
    loadThread();
    loadMessages();
    loadSources();
  }, [threadId]);

  const loadThread = async () => {
    try {
      const data = await threadsAPI.get(threadId);
      setThread(data);
    } catch (error) {
      console.error('Error loading thread:', error);
    }
  };

  const loadMessages = async () => {
    try {
      const data = await threadsAPI.getMessages(threadId);
      setMessages(data.messages || []);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const loadSources = async () => {
    try {
      const data = await threadsAPI.getSources(threadId);
      setSources(data || []);
    } catch (error) {
      console.error('Error loading sources:', error);
    }
  };

  const handleSendMessage = async (content: string) => {
    setLoading(true);
    setStreaming(true);
    setStreamingMessage('');
    setThinkingTrace('');

    // Add user message immediately
    const userMessage = {
      id: Date.now().toString(),
      role: 'USER',
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);

    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');

      // Create agent request with streaming
      const response = await fetch(`${process.env.NEXT_PUBLIC_AGENTS_URL || 'http://localhost:8000'}/research`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          thread_id: threadId,
          query: content,
          user_id: user.id,
          stream: true,
        }),
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No reader available');
      }

      let fullContent = '';
      let fullThinking = '';
      let receivedSources: any[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter((line) => line.trim());

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.substring(6));

              if (data.type === 'thinking') {
                fullThinking += data.content;
                setThinkingTrace(fullThinking);
              } else if (data.type === 'content') {
                fullContent += data.content;
                setStreamingMessage(fullContent);
              } else if (data.type === 'sources') {
                receivedSources = data.sources;
                setSources(receivedSources);
              } else if (data.type === 'complete') {
                // Finalize assistant message
                const assistantMessage = {
                  id: (Date.now() + 1).toString(),
                  role: 'ASSISTANT',
                  content: fullContent,
                  metadata: {
                    thinking: fullThinking,
                    sources: receivedSources,
                  },
                  createdAt: new Date().toISOString(),
                };
                setMessages((prev) => [...prev, assistantMessage]);
                setStreamingMessage('');
                setThinkingTrace('');
              }
            } catch (e) {
              console.error('Error parsing SSE data:', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setLoading(false);
      setStreaming(false);
      await loadSources();
    }
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static" color="default" elevation={1}>
        <Toolbar>
          <IconButton edge="start" onClick={onToggleSidebar} sx={{ mr: 2 }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
            {thread?.title || 'Chat'}
          </Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', flexGrow: 1, overflow: 'hidden' }}>
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <MessageList
            messages={messages}
            streamingMessage={streamingMessage}
            thinkingTrace={thinkingTrace}
            loading={loading}
          />
          <ChatInput onSend={handleSendMessage} disabled={loading} />
        </Box>

        <SourcePanel sources={sources} threadId={threadId} />
      </Box>
    </Box>
  );
}
