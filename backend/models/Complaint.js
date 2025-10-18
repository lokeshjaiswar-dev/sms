const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  residentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  residentName: {
    type: String,
    required: true
  },
  residentFlat: {
    type: String,
    required: true
  },
  title: { 
    type: String, 
    required: [true, 'Title is required'],
    trim: true,
    maxlength: 100
  },
  description: { 
    type: String, 
    required: [true, 'Description is required'],
    trim: true
  },
  category: { 
    type: String, 
    enum: ['plumbing', 'electrical', 'cleaning', 'security', 'lift', 'parking', 'other'],
    required: true
  },
  status: { 
    type: String, 
    enum: ['open', 'in-progress', 'resolved', 'closed'], 
    default: 'open' 
  },
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'urgent'], 
    default: 'medium' 
  },
  assignedTo: {
    type: String,
    default: ''
  },
  resolutionNotes: {
    type: String,
    default: ''
  },
  resolvedAt: Date
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Complaint', complaintSchema);