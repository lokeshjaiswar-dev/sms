const express = require('express');
const Bill = require('../models/Bill');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// @desc    Get all bills for resident
// @route   GET /api/bills/my-bills
// @access  Private
router.get('/my-bills', auth, async (req, res) => {
  try {
    const bills = await Bill.find({ residentId: req.user._id })
      .sort({ dueDate: 1 });
    
    res.json({
      success: true,
      bills
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching bills'
    });
  }
});

// @desc    Get bill by ID
// @route   GET /api/bills/:id
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const bill = await Bill.findOne({ 
      _id: req.params.id, 
      residentId: req.user._id 
    });

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found'
      });
    }

    res.json({
      success: true,
      bill
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching bill'
    });
  }
});

// @desc    Mark bill as paid
// @route   PUT /api/bills/:id/pay
// @access  Private
router.put('/:id/pay', auth, async (req, res) => {
  try {
    const bill = await Bill.findOne({ 
      _id: req.params.id, 
      residentId: req.user._id 
    });

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found'
      });
    }

    if (bill.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Bill is already paid'
      });
    }

    bill.status = 'paid';
    bill.paymentDate = new Date();
    bill.transactionId = `TXN${Date.now()}`;
    
    await bill.save();

    res.json({
      success: true,
      message: 'Bill marked as paid successfully',
      bill
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating bill'
    });
  }
});

// @desc    Get bills statistics for resident
// @route   GET /api/bills/stats/my-stats
// @access  Private
router.get('/stats/my-stats', auth, async (req, res) => {
  try {
    const totalBills = await Bill.countDocuments({ residentId: req.user._id });
    const pendingBills = await Bill.countDocuments({ 
      residentId: req.user._id, 
      status: 'pending' 
    });
    const paidBills = await Bill.countDocuments({ 
      residentId: req.user._id, 
      status: 'paid' 
    });
    const totalPendingAmount = await Bill.aggregate([
      { $match: { residentId: req.user._id, status: 'pending' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.json({
      success: true,
      stats: {
        totalBills,
        pendingBills,
        paidBills,
        totalPendingAmount: totalPendingAmount[0]?.total || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching bill statistics'
    });
  }
});

// ========== ADMIN ROUTES ========== //

// @desc    Get all bills (Admin)
// @route   GET /api/bills
// @access  Private/Admin
router.get('/', adminAuth, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let query = {};
    if (status) query.status = status;

    const bills = await Bill.find(query)
      .populate('residentId', 'name email phone flatNumber')
      .sort({ dueDate: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Bill.countDocuments(query);

    res.json({
      success: true,
      bills,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching bills'
    });
  }
});

// @desc    Create new bill (Admin)
// @route   POST /api/bills
// @access  Private/Admin
router.post('/', adminAuth, async (req, res) => {
  try {
    const { residentId, type, amount, dueDate, description, month } = req.body;

    // Check if resident exists
    const resident = await User.findById(residentId);
    if (!resident) {
      return res.status(404).json({
        success: false,
        message: 'Resident not found'
      });
    }

    const bill = new Bill({
      residentId,
      flatNumber: resident.flatNumber,
      type,
      amount,
      dueDate,
      description,
      month
    });

    await bill.save();

    // Populate resident info for response
    await bill.populate('residentId', 'name email phone flatNumber');

    res.status(201).json({
      success: true,
      message: 'Bill created successfully',
      bill
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating bill'
    });
  }
});

// @desc    Generate bills for all residents (Admin)
// @route   POST /api/bills/generate-bulk
// @access  Private/Admin
router.post('/generate-bulk', adminAuth, async (req, res) => {
  try {
    const { type, amount, dueDate, description, month } = req.body;

    // Get all residents
    const residents = await User.find({ role: 'resident' });

    if (residents.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No residents found'
      });
    }

    const bills = residents.map(resident => ({
      residentId: resident._id,
      flatNumber: resident.flatNumber,
      type,
      amount,
      dueDate,
      description,
      month
    }));

    await Bill.insertMany(bills);

    res.status(201).json({
      success: true,
      message: `${bills.length} bills generated successfully`,
      count: bills.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating bills'
    });
  }
});

// @desc    Update bill (Admin)
// @route   PUT /api/bills/:id
// @access  Private/Admin
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const bill = await Bill.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('residentId', 'name email phone flatNumber');

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found'
      });
    }

    res.json({
      success: true,
      message: 'Bill updated successfully',
      bill
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating bill'
    });
  }
});

// @desc    Delete bill (Admin)
// @route   DELETE /api/bills/:id
// @access  Private/Admin
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const bill = await Bill.findByIdAndDelete(req.params.id);

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found'
      });
    }

    res.json({
      success: true,
      message: 'Bill deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting bill'
    });
  }
});

module.exports = router;