const express = require('express');
const ConstituencyIssue = require('../models/constituencyIssue');
const { authenticate } = require('../middleware/auth');
const router = express.Router({ mergeParams: true });

// Get ranked issue list for a politician
router.get('/', authenticate, async (req, res) => {
  try {
    const issues = await ConstituencyIssue.findByPoliticianSlug(req.params.slug);

    res.json({
      success: true,
      data: issues
    });
  } catch (error) {
    console.error('Error fetching constituency issues:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while fetching constituency issues.'
    });
  }
});

// Get emerging issues for a politician
router.get('/emerging', authenticate, async (req, res) => {
  try {
    const emergingIssues = await ConstituencyIssue.findEmergingByPoliticianSlug(req.params.slug);

    res.json({
      success: true,
      data: emergingIssues
    });
  } catch (error) {
    console.error('Error fetching emerging issues:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while fetching emerging issues.'
    });
  }
});

// Get trending topic tags for a politician
router.get('/topics', authenticate, async (req, res) => {
  try {
    // This would typically be implemented by querying the mentions table
    // and extracting unique topics, then ranking by frequency
    // For now, we'll return a placeholder response
    res.json({
      success: true,
      data: [
        { topic: 'infrastructure', count: 124 },
        { topic: 'water', count: 98 },
        { topic: 'employment', count: 87 },
        { topic: 'education', count: 76 },
        { topic: 'healthcare', count: 65 }
      ]
    });
  } catch (error) {
    console.error('Error fetching trending topics:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while fetching trending topics.'
    });
  }
});

module.exports = router;