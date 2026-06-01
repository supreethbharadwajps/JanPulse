const express = require('express');
const SocialPost = require('../models/socialPost');
const { authenticate } = require('../middleware/auth');
const router = express.Router({ mergeParams: true });

// Get own post analytics for a politician
router.get('/', authenticate, async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const posts = await SocialPost.findByPoliticianSlug(req.params.slug, { limit: parseInt(limit) });

    res.json({
      success: true,
      data: posts
    });
  } catch (error) {
    console.error('Error fetching social posts:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while fetching social posts.'
    });
  }
});

// Get best performing posts for a politician
router.get('/top', authenticate, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const topPosts = await SocialPost.findTopByPoliticianSlug(req.params.slug, parseInt(limit));

    res.json({
      success: true,
      data: topPosts
    });
  } catch (error) {
    console.error('Error fetching top posts:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while fetching top posts.'
    });
  }
});

// Get response bias for a politician's posts
router.get('/response-bias', authenticate, async (req, res) => {
  try {
    const responseBias = await SocialPost.getResponseBiasByPoliticianSlug(req.params.slug);

    res.json({
      success: true,
      data: responseBias
    });
  } catch (error) {
    console.error('Error fetching response bias:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while fetching response bias.'
    });
  }
});

module.exports = router;