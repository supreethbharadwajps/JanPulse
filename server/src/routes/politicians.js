const express = require('express');
const Politician = require('../models/politician');
const User = require('../models/user');
const { authenticate, authorize } = require('../middleware/auth');
const router = express.Router();

// Get all politicians for the current user
router.get('/', authenticate, async (req, res) => {
  try {
    const politicians = await User.findPoliticiansForUser(req.user.id);

    res.json({
      success: true,
      data: politicians
    });
  } catch (error) {
    console.error('Error fetching politicians:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while fetching politicians.'
    });
  }
});

// Create a new politician profile
router.post('/', authenticate, authorize(['owner', 'editor', 'admin']), async (req, res) => {
  try {
    const politicianData = req.body;
// Fix aliases array for postgres
if (Array.isArray(politicianData.aliases)) {
  politicianData.aliases = politicianData.aliases.filter(Boolean);
} else {
  politicianData.aliases = [];
}

// Remove empty fields
Object.keys(politicianData).forEach(key => {
  if (politicianData[key] === '' || politicianData[key] === null) {
    delete politicianData[key];
  }
});
    // Create the politicianconst politicianId = await Politician.create(politicianData);
    
const result = await Politician.create(politicianData);
const politicianId = result?.id || result;
    // Associate the politician with the userawait User.addUserToPolitician(req.user.id, politicianId, 'owner');
await User.addUserToPolitician(req.user.id, politicianId, 'owner');
    // Fetch the created politician
    const politician = await Politician.findBySlug(politicianData.slug);

    res.status(201).json({
      success: true,
      data: politician
    });
  } catch (error)  {
  console.error('Error creating politician:', error.message, error.detail);
  res.status(500).json({
    success: false,
    error: error.detail || error.message || 'An error occurred while creating the politician.'
  });
}
});

// Get a specific politician by slug
router.get('/:slug', authenticate, async (req, res) => {
  try {
    const politician = await Politician.findBySlug(req.params.slug);

    if (!politician) {
      return res.status(404).json({
        success: false,
        error: 'Politician not found.'
      });
    }

    res.json({
      success: true,
      data: politician
    });
  } catch (error) {
    console.error('Error fetching politician:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while fetching the politician.'
    });
  }
});

// Update a politician profile
router.put('/:slug', authenticate, authorize(['owner', 'editor', 'admin']), async (req, res) => {
  try {
    const politician = await Politician.findBySlug(req.params.slug);

    if (!politician) {
      return res.status(404).json({
        success: false,
        error: 'Politician not found.'
      });
    }

    await Politician.update(req.params.slug, req.body);

    // Fetch the updated politician
    const updatedPolitician = await Politician.findBySlug(req.params.slug);

    res.json({
      success: true,
      data: updatedPolitician
    });
  } catch (error) {
    console.error('Error updating politician:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while updating the politician.'
    });
  }
});

// Delete a politician profile
router.delete('/:slug', authenticate, authorize(['owner', 'admin']), async (req, res) => {
  try {
    const politician = await Politician.findBySlug(req.params.slug);

    if (!politician) {
      return res.status(404).json({
        success: false,
        error: 'Politician not found.'
      });
    }

    await Politician.delete(req.params.slug);

    res.json({
      success: true,
      message: 'Politician deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting politician:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred while deleting the politician.'
    });
  }
});

module.exports = router;