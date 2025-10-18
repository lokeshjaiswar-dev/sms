const express = require('express');
const Notice = require('../models/Notice');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// @desc    Get all active notices
// @route   GET /api/notices
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { category, important } = req.query;
    
    let query = { 
      isActive: true,
      expiryDate: { $gte: new Date() }
    };
    
    if (category) query.category = category;
    if (important === 'true') query.important = true;

    const notices = await Notice.find(query)
      .select('-isActive')
      .sort({ important: -1, createdAt: -1 });

    res.json({
      success: true,
      notices
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching notices'
    });
  }
});

// @desc    Get notice by ID
// @route   GET /api/notices/:id
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const notice = await Notice.findOne({
      _id: req.params.id,
      isActive: true,
      expiryDate: { $gte: new Date() }
    });

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found'
      });
    }

    res.json({
      success: true,
      notice
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching notice'
    });
  }
});

// ========== ADMIN ROUTES ========== //

// @desc    Get all notices (Admin - including inactive)
// @route   GET /api/notices/admin/all
// @access  Private/Admin
router.get('/admin/all', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, active } = req.query;
    
    let query = {};
    if (active === 'true') query.isActive = true;
    if (active === 'false') query.isActive = false;

    const notices = await Notice.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Notice.countDocuments(query);

    res.json({
      success: true,
      notices,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching notices'
    });
  }
});

// @desc    Create new notice
// @route   POST /api/notices
// @access  Private/Admin
router.post('/', adminAuth, async (req, res) => {
  try {
    const { title, content, category, priority, expiryDate, important } = req.body;

    // Validate expiry date
    if (new Date(expiryDate) <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Expiry date must be in the future'
      });
    }

    const notice = new Notice({
      title,
      content,
      category,
      priority,
      expiryDate,
      important: important || false,
      createdBy: req.user._id,
      createdByName: req.user.name
    });

    await notice.save();

    res.status(201).json({
      success: true,
      message: 'Notice created successfully',
      notice
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating notice'
    });
  }
});

// @desc    Update notice
// @route   PUT /api/notices/:id
// @access  Private/Admin
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { title, content, category, priority, expiryDate, important, isActive } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (category !== undefined) updateData.category = category;
    if (priority !== undefined) updateData.priority = priority;
    if (expiryDate !== undefined) updateData.expiryDate = expiryDate;
    if (important !== undefined) updateData.important = important;
    if (isActive !== undefined) updateData.isActive = isActive;

    const notice = await Notice.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found'
      });
    }

    res.json({
      success: true,
      message: 'Notice updated successfully',
      notice
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating notice'
    });
  }
});

// @desc    Delete notice
// @route   DELETE /api/notices/:id
// @access  Private/Admin
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found'
      });
    }

    res.json({
      success: true,
      message: 'Notice deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting notice'
    });
  }
});

// @desc    Get notice statistics
// @route   GET /api/notices/stats/admin-stats
// @access  Private/Admin
router.get('/stats/admin-stats', adminAuth, async (req, res) => {
  try {
    const totalNotices = await Notice.countDocuments();
    const activeNotices = await Notice.countDocuments({ isActive: true });
    const expiredNotices = await Notice.countDocuments({ 
      expiryDate: { $lt: new Date() } 
    });
    
    const noticesByCategory = await Notice.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    const importantNotices = await Notice.countDocuments({ important: true });

    res.json({
      success: true,
      stats: {
        totalNotices,
        activeNotices,
        expiredNotices,
        importantNotices,
        byCategory: noticesByCategory
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching notice statistics'
    });
  }
});

module.exports = router;