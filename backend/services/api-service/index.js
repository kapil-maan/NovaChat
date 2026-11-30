import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import client from 'prom-client';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.API_SERVICE_PORT || 5000;

// Prometheus metrics
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics({ prefix: 'novachat_api_' });

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'api-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Default chat rooms catalog
const rooms = [
  { id: 'General', name: 'General', description: 'Public lobby for all users' },
  { id: 'DevOps', name: 'Cloud & DevOps', description: 'Discussions on CI/CD, Docker & AWS' },
  { id: 'Developers', name: 'Developers', description: 'Frontend and backend development' }
];

app.get('/api/rooms', (req, res) => {
  res.json(rooms);
});

// Metrics endpoint for Prometheus
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

app.listen(PORT, () => {
  console.log(`🌐 API Gateway Service running on port ${PORT}`);
});
