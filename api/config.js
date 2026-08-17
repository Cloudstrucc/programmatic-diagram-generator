// config.js - API Server Configuration
require('dotenv').config();

module.exports = {
  server: {
    port: process.env.PORT || 3000,
    host: process.env.HOST || '0.0.0.0'
  },

  database: {
    connectionString: process.env.MONGODB_URI || 'mongodb://localhost:27017/diagram-generator',
    usageCollection: 'usage',
    queueCollection: 'queue'
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
    expiresIn: '30d'
  },

  rateLimit: {
    free: 10,      // requests per day
    standard: 100,
    pro: 500,
    enterprise: 10000
  },

  queue: {
    maxSize: 1000,
    processingTimeout: 300000  // 5 minutes
  },

  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY,
    model: process.env.CLAUDE_MODEL || 'claude-sonnet-4-20250514'
  },

  // Generation window: protect the day-to-day site during business hours.
  // Generation is paused between businessStart and businessEnd (local `timezone`)
  // and runs overnight; an admin override can temporarily re-open it.
  // Ottawa/Ontario => America/Toronto (Eastern; DST handled automatically).
  generation: {
    enabled: (process.env.GENERATION_WINDOW_ENABLED || 'true') !== 'false',
    businessStart: process.env.GENERATION_BUSINESS_START || '07:00',
    businessEnd: process.env.GENERATION_BUSINESS_END || '19:00',
    timezone: process.env.GENERATION_TZ || 'America/Toronto',
    settingsCollection: 'settings',
    maxOverrideMinutes: parseInt(process.env.GENERATION_MAX_OVERRIDE_MIN || '720', 10)
  },

  // Admin controls (override command / admin endpoints). No key set => admin API disabled.
  admin: {
    key: process.env.ADMIN_KEY || null
  }
};