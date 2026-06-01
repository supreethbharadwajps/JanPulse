const express = require('express');
const SentimentSnapshot = require('../models/sentimentSnapshot');
const { authenticate } = require('../middleware/auth');
const db = require('../config/db');
const router = express.Router({ mergeParams: true });

router.get('/', authenticate, async (req, res) => {
  try {
    const currentSentiment = await SentimentSnapshot.getCurrentByPoliticianSlug(req.params.slug);
    if (!currentSentiment) {
      return res.status(404).json({ success: false, error: 'Sentiment data not found.' });
    }
    res.json({ success: true, data: currentSentiment });
  } catch (error) {
    console.error('Error fetching current sentiment:', error);
    res.status(500).json({ success: false, error: 'An error occurred while fetching sentiment data.' });
  }
});

router.get('/history', authenticate, async (req, res) => {
  try {
    const { window = '24h', limit = 30 } = req.query;
    const history = await SentimentSnapshot.findHistoryByPoliticianSlug(req.params.slug, window, parseInt(limit));
    res.json({ success: true, data: history });
  } catch (error) {
    console.error('Error fetching sentiment history:', error);
    res.status(500).json({ success: false, error: 'An error occurred while fetching sentiment history.' });
  }
});

router.get('/breakdown', authenticate, async (req, res) => {
  try {
    const result = await db('mentions')
      .join('politicians', 'mentions.politician_id', 'politicians.id')
      .where('politicians.slug', req.params.slug)
      .whereNotNull('mentions.sentiment')
      .groupBy('mentions.platform')
      .select(
        'mentions.platform',
        db.raw('COUNT(*) as volume'),
        db.raw("AVG(CASE WHEN mentions.sentiment = 'positive' THEN 1 WHEN mentions.sentiment = 'negative' THEN 0 ELSE 0.5 END) * 100 as score")
      );

    const breakdown = {};
    result.forEach(row => {
      breakdown[row.platform] = {
        score: parseFloat(parseFloat(row.score).toFixed(1)),
        volume: parseInt(row.volume)
      };
    });

    res.json({ success: true, data: breakdown });
  } catch (error) {
    console.error('Error fetching sentiment breakdown:', error);
    res.status(500).json({ success: false, error: 'An error occurred while fetching sentiment breakdown.' });
  }
});

module.exports = router;
