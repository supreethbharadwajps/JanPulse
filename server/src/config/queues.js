const { Queue } = require('bullmq');
const redis = require('./redis');

// Create queues for different types of jobs
const ingestionQueue = new Queue('feed-ingestion', { connection: redis });
const sentimentQueue = new Queue('sentiment-analysis', { connection: redis });

module.exports = {
  ingestionQueue,
  sentimentQueue
};