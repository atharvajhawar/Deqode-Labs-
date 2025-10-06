'use client';

import React, { useEffect, useRef } from 'react';
import { Box, Paper, Typography, Chip, Collapse, IconButton } from '@mui/material';
import { ExpandMore, ExpandLess } from '@mui/icons-material';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  role: string;
  content: string;
  metadata?: any;
  createdAt: string;
}

interface MessageListProps {
  messages: Message[];
  streamingMessage?: string;
  thinkingTrace?: string;
  loading?: boolean;
}

export default function MessageList({
  messages,
  streamingMessage,
  thinkingTrace,
  loading,
}: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [expandedThinking, setExpandedThinking] = React.useState<Record<string, boolean>>({});

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingMessage]);

  const toggleThinking = (id: string) => {
    setExpandedThinking((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <Box
      sx={{
        flexGrow: 1,
        overflow: 'auto',
        p: 2,
        bgcolor: 'grey.50',
      }}
    >
      {messages.map((message) => (
        <Box
          key={message.id}
          sx={{
            display: 'flex',
            justifyContent: message.role === 'USER' ? 'flex-end' : 'flex-start',
            mb: 2,
          }}
        >
          <Paper
            sx={{
              p: 2,
              maxWidth: '80%',
              bgcolor: message.role === 'USER' ? 'primary.main' : 'white',
              color: message.role === 'USER' ? 'white' : 'text.primary',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <Chip
                label={message.role === 'USER' ? 'You' : 'Assistant'}
                size="small"
                sx={{ mr: 1 }}
              />
              <Typography variant="caption" color={message.role === 'USER' ? 'inherit' : 'text.secondary'}>
                {new Date(message.createdAt).toLocaleTimeString()}
              </Typography>
            </Box>

            <Typography
              variant="body1"
              sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
            >
              {message.role === 'ASSISTANT' ? (
                <ReactMarkdown>{message.content}</ReactMarkdown>
              ) : (
                message.content
              )}
            </Typography>

            {message.metadata?.thinking && (
              <Box sx={{ mt: 2 }}>
                <Box
                  sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
                  onClick={() => toggleThinking(message.id)}
                >
                  <Typography variant="caption" color="primary">
                    View Thinking Process
                  </Typography>
                  <IconButton size="small">
                    {expandedThinking[message.id] ? <ExpandLess /> : <ExpandMore />}
                  </IconButton>
                </Box>
                <Collapse in={expandedThinking[message.id]}>
                  <Paper sx={{ p: 1, mt: 1, bgcolor: 'grey.100' }}>
                    <Typography variant="caption" sx={{ whiteSpace: 'pre-wrap' }}>
                      {message.metadata.thinking}
                    </Typography>
                  </Paper>
                </Collapse>
              </Box>
            )}
          </Paper>
        </Box>
      ))}

      {streamingMessage && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
          <Paper sx={{ p: 2, maxWidth: '80%', bgcolor: 'white' }}>
            <Chip label="Assistant" size="small" sx={{ mb: 1 }} />
            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
              <ReactMarkdown>{streamingMessage}</ReactMarkdown>
            </Typography>
            {thinkingTrace && (
              <Box sx={{ mt: 1, p: 1, bgcolor: 'grey.100', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {thinkingTrace}
                </Typography>
              </Box>
            )}
          </Paper>
        </Box>
      )}

      <div ref={messagesEndRef} />
    </Box>
  );
}
