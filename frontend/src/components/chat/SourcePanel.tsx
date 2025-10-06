'use client';

import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  Link,
  Chip,
  Button,
  Divider,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Download, OpenInNew } from '@mui/icons-material';
import { reportsAPI } from '@/lib/api';

interface SourcePanelProps {
  sources: any[];
  threadId: string;
}

export default function SourcePanel({ sources, threadId }: SourcePanelProps) {
  const [generating, setGenerating] = useState(false);
  const [reportDialog, setReportDialog] = useState(false);
  const [reportFormat, setReportFormat] = useState<'MARKDOWN' | 'HTML'>('MARKDOWN');

  const handleGenerateReport = async () => {
    setGenerating(true);
    try {
      const report = await reportsAPI.generate(
        threadId,
        `Research Report - ${new Date().toLocaleDateString()}`,
        reportFormat
      );

      // Download the report
      const blob = await reportsAPI.download(report.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report.${reportFormat === 'HTML' ? 'html' : 'md'}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setReportDialog(false);
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setGenerating(false);
    }
  };

  const uniqueSources = sources.filter(
    (source, index, self) =>
      index === self.findIndex((s) => s.url === source.url)
  );

  return (
    <Paper
      sx={{
        width: 320,
        borderLeft: 1,
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" gutterBottom>
          Sources ({uniqueSources.length})
        </Typography>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<Download />}
          onClick={() => setReportDialog(true)}
          disabled={uniqueSources.length === 0}
        >
          Export Report
        </Button>
      </Box>

      <List sx={{ flexGrow: 1, overflow: 'auto', p: 0 }}>
        {uniqueSources.length === 0 ? (
          <Box sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              No sources yet. Send a message to start research.
            </Typography>
          </Box>
        ) : (
          uniqueSources.map((source, index) => (
            <React.Fragment key={index}>
              <ListItem sx={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', mb: 1 }}>
                  <Chip label={`[${index + 1}]`} size="small" sx={{ mr: 1 }} />
                  <Typography variant="caption" color="text.secondary">
                    {source.domain || 'Unknown'}
                  </Typography>
                </Box>

                <Link
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' },
                    mb: 1,
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 500, flexGrow: 1 }}>
                    {source.title || 'Untitled'}
                  </Typography>
                  <OpenInNew fontSize="small" sx={{ ml: 0.5 }} />
                </Link>

                {source.snippet && (
                  <Typography variant="caption" color="text.secondary">
                    {source.snippet.substring(0, 100)}
                    {source.snippet.length > 100 ? '...' : ''}
                  </Typography>
                )}
              </ListItem>
              <Divider />
            </React.Fragment>
          ))
        )}
      </List>

      <Dialog open={reportDialog} onClose={() => setReportDialog(false)}>
        <DialogTitle>Export Report</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Choose the format for your research report:
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant={reportFormat === 'MARKDOWN' ? 'contained' : 'outlined'}
              onClick={() => setReportFormat('MARKDOWN')}
            >
              Markdown
            </Button>
            <Button
              variant={reportFormat === 'HTML' ? 'contained' : 'outlined'}
              onClick={() => setReportFormat('HTML')}
            >
              HTML
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReportDialog(false)}>Cancel</Button>
          <Button
            onClick={handleGenerateReport}
            variant="contained"
            disabled={generating}
          >
            {generating ? 'Generating...' : 'Download'}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
