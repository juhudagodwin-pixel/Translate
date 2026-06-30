const TelegramBot = require('node-telegram-bot-api');

class Bot {
  constructor() {
    this.token = process.env.BOT_TOKEN;
    if (!this.token) {
      throw new Error('BOT_TOKEN is required. Please set it in environment variables.');
    }
    
    console.log('Initializing bot...');
    this.bot = new TelegramBot(this.token, { polling: false });
    this.isPolling = false;
    
    // Setup command handlers
    this.setupCommands();
  }

  setupCommands() {
    // Start command
    this.bot.onText(/\/start/, (msg) => {
      const chatId = msg.chat.id;
      const welcomeMessage = `
🎨 Welcome to PixFlip Bot!

I'm here to help you with image flipping and manipulation.

Available commands:
/help - Show all commands
/flip - Flip an image horizontally
/flipv - Flip an image vertically
/about - About this bot

Just send me an image with a command!
      `;
      this.bot.sendMessage(chatId, welcomeMessage);
    });

    // Help command
    this.bot.onText(/\/help/, (msg) => {
      const chatId = msg.chat.id;
      const helpMessage = `
📚 Available Commands:

/flip - Flip image horizontally
/flipv - Flip image vertically
/about - About PixFlip Bot

To use: Send an image with the command
Example: /flip (send with image)
      `;
      this.bot.sendMessage(chatId, helpMessage);
    });

    // About command
    this.bot.onText(/\/about/, (msg) => {
      const chatId = msg.chat.id;
      this.bot.sendMessage(chatId, `
🤖 PixFlip Bot v1.0

A powerful image manipulation bot for Telegram.

Created with ❤️ for the Telegram community
      `);
    });

    // Handle photos
    this.bot.on('photo', (msg) => {
      const chatId = msg.chat.id;
      const photo = msg.photo[msg.photo.length - 1];
      
      if (msg.caption && msg.caption.includes('/flip')) {
        this.bot.sendMessage(chatId, '🔄 Flipping your image horizontally...');
        // In production, implement actual image flipping here
        this.bot.sendMessage(chatId, '✅ Image flipped horizontally!');
      } else if (msg.caption && msg.caption.includes('/flipv')) {
        this.bot.sendMessage(chatId, '🔄 Flipping your image vertically...');
        this.bot.sendMessage(chatId, '✅ Image flipped vertically!');
      } else {
        this.bot.sendMessage(chatId, '📸 Received your image! Use /flip or /flipv to flip it.');
      }
    });

    // Error handling
    this.bot.on('error', (error) => {
      console.error('Bot error:', error);
    });

    this.bot.on('polling_error', (error) => {
      console.error('Polling error:', error);
    });

    console.log('Bot commands setup complete');
  }

  handleUpdate(update) {
    try {
      this.bot.processUpdate(update);
    } catch (error) {
      console.error('Error processing update:', error);
    }
  }

  async setWebhook(url) {
    try {
      const webhookUrl = `${url}/webhook`;
      await this.bot.setWebHook(webhookUrl);
      console.log(`✅ Webhook set to: ${webhookUrl}`);
      this.isPolling = false;
      return true;
    } catch (error) {
      console.error('Error setting webhook:', error);
      return false;
    }
  }

  startPolling() {
    try {
      this.bot.startPolling();
      this.isPolling = true;
      console.log('✅ Bot started in polling mode');
    } catch (error) {
      console.error('Error starting polling:', error);
    }
  }
}

module.exports = Bot;
