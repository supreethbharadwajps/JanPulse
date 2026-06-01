const express = require('express');
const Mention = require('../models/mention');
const { authenticate } = require('../middleware/auth');
const router = express.Router({ mergeParams: true });

// Get paginated mention feed for a politician
router.get('/', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 20, platform, sentiment, from, to } = req.query;

    const mentions = await Mention.findByPoliticianSlug(req.params.slug, {
      page: parseInt(page),
      limit: parseInt(limit),
      platform,
      sentiment,
      from,
      to
    });

    const total = await Mention.countByPoliticianSlug(req.params.slug);

    res.json({
      success: true,
      data: mentions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching mentions:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while fetching mentions.'
    });
  }
});

// Get top viral mentions for a politician
router.get('/viral', authenticate, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const viralMentions = await Mention.findViralByPoliticianSlug(req.params.slug, parseInt(limit));

    res.json({
      success: true,
      data: viralMentions
    });
  } catch (error) {
    console.error('Error fetching viral mentions:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while fetching viral mentions.'
    });
  }
});

module.exports = router;