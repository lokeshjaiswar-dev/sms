const express = require('express');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// @desc    Get all complaints for resident
// @route   GET /api/complaints/my-complaints
// @access  Private
router.get('/my-complaints', auth, async (req, res) => {
  try {
    const complaints = await Complaint.find({ residentId: req.user._id })
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      complaints
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching complaints'
    });
  }
});

// @desc    Get complaint by ID
// @route   GET /api/complaints/:id
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ 
      _id: req.params.id, 
      residentId: req.user._id 
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    res.json({
      success: true,
      complaint
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching complaint'
    });
  }
});

// @desc    Create new complaint
// @route   POST /api/complaints
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    const complaint = new Complaint({
      residentId: req.user._id,
      residentName: req.user.name,
      residentFlat: req.user.flatNumber,
      title,
      description,
      category,
      priority: priority || 'medium'
    });

    await complaint.save();

    res.status(201).json({
      success: true,
      message: 'Complaint raised successfully',
      complaint
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating complaint'
    });
  }
});

// @desc    Get complaint statistics for resident
// @route   GET /api/complaints/stats/my-stats
// @access  Private
router.get('/stats/my-stats', auth, async (req, res) => {
  try {
    const totalComplaints = await Complaint.countDocuments({ residentId: req.user._id });
    const openComplaints = await Complaint.countDocuments({ 
      residentId: req.user._id, 
      status: 'open' 
    });
    const inProgressComplaints = await Complaint.countDocuments({ 
      residentId: req.user._id, 
      status: 'in-progress' 
    });
    const resolvedComplaints = await Complaint.countDocuments({ 
      residentId: req.user._id, 
      status: 'resolved' 
    });

    res.json({
      success: true,
      stats: {
        totalComplaints,
        openComplaints,
        inProgressComplaints,
        resolvedComplaints
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching complaint statistics'
    });
  }
});

// ========== ADMIN ROUTES ========== //

// @desc    Get all complaints (Admin)
// @route   GET /api/complaints
// @access  Private/Admin
router.get('/', adminAuth, async (req, res) => {
  try {
    const { status, category, page = 1, limit = 10 } = req.query;
    
    let query = {};
    if (status) query.status = status;
    if (category) query.category = category;

    const complaints = await Complaint.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Complaint.countDocuments(query);

    res.json({
      success: true,
      complaints,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching complaints'
    });
  }
});

// @desc    Update complaint (Admin)
// @route   PUT /api/complaints/:id
// @access  Private/Admin
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { status, assignedTo, resolutionNotes } = req.body;
    
    const updateData = { status };
    if (assignedTo) updateData.assignedTo = assignedTo;
    if (resolutionNotes) updateData.resolutionNotes = resolutionNotes;
    
    // Set resolvedAt if status is resolved
    if (status === 'resolved' && !req.body.resolvedAt) {
      updateData.resolvedAt = new Date();
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    res.json({
      success: true,
      message: 'Complaint updated successfully',
      complaint
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating complaint'
    });
  }
});

// @desc    Get complaint statistics (Admin)
// @route   GET /api/complaints/stats/admin-stats
// @access  Private/Admin
router.get('/stats/admin-stats', adminAuth, async (req, res) => {
  try {
    const totalComplaints = await Complaint.countDocuments();
    const openComplaints = await Complaint.countDocuments({ status: 'open' });
    const inProgressComplaints = await Complaint.countDocuments({ status: 'in-progress' });
    const resolvedComplaints = await Complaint.countDocuments({ status: 'resolved' });
    
    const complaintsByCategory = await Complaint.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    const complaintsByPriority = await Complaint.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      stats: {
        totalComplaints,
        openComplaints,
        inProgressComplaints,
        resolvedComplaints,
        byCategory: complaintsByCategory,
        byPriority: complaintsByPriority
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching complaint statistics'
    });
  }
});

// @desc    Delete complaint (Admin)
// @route   DELETE /api/complaints/:id
// @access  Private/Admin
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    res.json({
      success: true,
      message: 'Complaint deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting complaint'
    });
  }
});

module.exports = router;