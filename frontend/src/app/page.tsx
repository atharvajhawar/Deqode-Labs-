'use client';

import React from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  Paper,
} from '@mui/material';
import {
  Search,
  TrendingUp,
  Memory,
  Assessment,
  Speed,
  Security,
} from '@mui/icons-material';
import Link from 'next/link';

export default function HomePage() {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 8 }}>
        {/* Hero Section */}
        <Box textAlign="center" mb={8}>
          <Typography variant="h2" component="h1" gutterBottom>
            Deep Finance Research Chatbot
          </Typography>
          <Typography variant="h5" color="text.secondary" paragraph>
            AI-powered financial research with multi-step web analysis,
            smart memory, and cited reports
          </Typography>
          <Box mt={4}>
            <Button
              component={Link}
              href="/auth/register"
              variant="contained"
              size="large"
              sx={{ mr: 2 }}
            >
              Get Started
            </Button>
            <Button
              component={Link}
              href="/auth/login"
              variant="outlined"
              size="large"
            >
              Sign In
            </Button>
          </Box>
        </Box>

        {/* Features Grid */}
        <Grid container spacing={4} mb={8}>
          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Search color="primary" sx={{ fontSize: 40, mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Deep Web Research
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Multi-step AI agents search across financial sources,
                  deduplicate results, and synthesize comprehensive reports.
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Memory color="primary" sx={{ fontSize: 40, mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Smart Memory
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Short-term context and long-term semantic memory
                  help provide personalized, context-aware responses.
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Assessment color="primary" sx={{ fontSize: 40, mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Cited Reports
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Generate exportable reports with inline citations,
                  source panels, and professional financial analysis.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Demo Section */}
        <Paper sx={{ p: 4, mb: 8, bgcolor: 'grey.50' }}>
          <Typography variant="h4" gutterBottom>
            Try the Demo
          </Typography>
          <Typography variant="body1" paragraph>
            Experience the power of AI financial research with our sample query:
          </Typography>
          <Box sx={{ bgcolor: 'white', p: 3, borderRadius: 1, mb: 3 }}>
            <Typography variant="h6" color="primary">
              "Is HDFC Bank undervalued vs peers in last 2 quarters?"
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" paragraph>
            This demo showcases multi-step research, peer comparison analysis,
            and comprehensive reporting with live sources.
          </Typography>
          <Button variant="contained" color="secondary">
            Run Demo Query
          </Button>
        </Paper>

        {/* Tech Stack */}
        <Box mb={8}>
          <Typography variant="h4" gutterBottom textAlign="center">
            Technology Stack
          </Typography>
          <Grid container spacing={2} justifyContent="center">
            {[
              'Next.js', 'NestJS', 'Python', 'LangGraph', 'PostgreSQL',
              'Redis', 'Material-UI', 'TypeScript', 'Docker', 'Prisma'
            ].map((tech) => (
              <Grid item key={tech}>
                <Chip label={tech} variant="outlined" />
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Stats */}
        <Grid container spacing={4} textAlign="center">
          <Grid item xs={12} md={3}>
            <TrendingUp color="primary" sx={{ fontSize: 60 }} />
            <Typography variant="h4">100+</Typography>
            <Typography variant="body2" color="text.secondary">
              Financial Sources
            </Typography>
          </Grid>
          <Grid item xs={12} md={3}>
            <Speed color="primary" sx={{ fontSize: 60 }} />
            <Typography variant="h4">{'<30s'}</Typography>
            <Typography variant="body2" color="text.secondary">
              Average Response Time
            </Typography>
          </Grid>
          <Grid item xs={12} md={3}>
            <Memory color="primary" sx={{ fontSize: 60 }} />
            <Typography variant="h4">Persistent</Typography>
            <Typography variant="body2" color="text.secondary">
              Memory & Context
            </Typography>
          </Grid>
          <Grid item xs={12} md={3}>
            <Security color="primary" sx={{ fontSize: 60 }} />
            <Typography variant="h4">Secure</Typography>
            <Typography variant="body2" color="text.secondary">
              JWT Authentication
            </Typography>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
}