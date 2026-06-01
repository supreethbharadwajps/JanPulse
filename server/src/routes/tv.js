const express = require('express');
const Politician = require('../models/politician');
const Mention = require('../models/mention');
const SentimentSnapshot = require('../models/sentimentSnapshot');
const ConstituencyIssue = require('../models/constituencyIssue');
const SocialPost = require('../models/socialPost');
const router = express.Router();

// Get TV display configuration
router.get('/:slug/config', async (req, res) => {
  try {
    const politician = await Politician.findBySlug(req.params.slug);

    if (!politician) {
      return res.status(404).json({
        success: false,
        error: 'Politician not found.'
      });
    }

    // Return TV display configuration
    res.json({
      success: true,
      data: {
        politician: {
          id: politician.id,
          name: politician.name,
          slug: politician.slug,
          party: politician.party,
          constituency: politician.constituency,
          state: politician.state,
          photo_url: politician.photo_url
        },
        displaySettings: {
          rotationInterval: 45000, // 45 seconds
          theme: 'dark',
          fontSize: 'large'
        }
      }
    });
  } catch (error) {
    console.error('Error fetching TV config:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while fetching TV configuration.'
    });
  }
});

// Get all panels data in one call (for TV)
router.get('/:slug/snapshot', async (req, res) => {
  try {
    const politician = await Politician.findBySlug(req.params.slug);

    if (!politician) {
      return res.status(404).json({
        success: false,
        error: 'Politician not found.'
      });
    }

    // Fetch all relevant data for TV display
    const [currentSentiment, recentMentions, topIssues, socialPosts] = await Promise.all([
      SentimentSnapshot.getCurrentByPoliticianSlug(req.params.slug),
      Mention.findByPoliticianSlug(req.params.slug, { limit: 8 }),
      ConstituencyIssue.findByPoliticianSlug(req.params.slug),
      SocialPost.findByPoliticianSlug(req.params.slug, { limit: 5 })
    ]);

    res.json({
      success: true,
      data: {
        politician: {
          id: politician.id,
          name: politician.name,
          slug: politician.slug,
          party: politician.party,
          constituency: politician.constituency,
          state: politician.state,
          photo_url: politician.photo_url
        },
        currentSentiment,
        recentMentions,
        topIssues: topIssues.slice(0, 6),
        socialPosts: socialPosts.slice(0, 3)
      }
    });
  } catch (error) {
    console.error('Error fetching TV snapshot:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while fetching TV snapshot data.'
    });
  }
});

module.exports = router;