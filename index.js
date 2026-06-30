require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Bot = require('./bot');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'PixFlip Bot is running!',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Webhook endpoint
app.post('/webhook', (req, res) => {
  try {
    if (req.body && req.body.message) {
      bot.handleUpdate(req.body);
      res.sendStatus(200);
    } else {
      res.sendStatus(400);
    }
  } catch (error) {
    console.error('Webhook error:', error);
    res.sendStatus(500);
  }
});

// Initialize bot
let bot;
try {
  bot = new Bot();
  console.log('Bot initialized successfully');
} catch (error) {
  console.error('Failed to initialize bot:', error);
  process.exit(1);
}

// Set webhook
const WEBHOOK_URL = process.env.WEBHOOK_URL || `https://${process.env.RAILWAY_STATIC_URL}`;
if (WEBHOOK_URL) {
  bot.setWebhook(WEBHOOK_URL).then(() => {
    console.log(`Webhook set to: ${WEBHOOK_URL}/webhook`);
  }).catch(err => {
    console.error('Failed to set webhook:', err);
    // Fallback to polling
    console.log('Falling back to polling mode...');
    bot.startPolling();
  });
} else {
  console.log('No webhook URL provided, using polling mode...');
  bot.startPolling();
}

// Start server
app.listen(port, '0.0.0.0', () => {
  console.log(`Server is running on port ${port}`);
  console.log(`Health check: http://localhost:${port}/health`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Shutting down gracefully...');
  process.exit(0);
});

// Error handlers
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
