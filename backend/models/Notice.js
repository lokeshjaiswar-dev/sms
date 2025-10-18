const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: [true, 'Title is required'],
    trim: true,
    maxlength: 200
  },
  content: { 
    type: String, 
    required: [true, 'Content is required'],
    trim: true
  },
  category: { 
    type: String, 
    enum: ['general', 'maintenance', 'event', 'emergency', 'payment'], 
    default: 'general' 
  },
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high'], 
    default: 'medium' 
  },
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  createdByName: {
    type: String,
    required: true
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  expiryDate: {
    type: Date,
    required: true
  },
  important: {
    type: Boolean,
    default: false
  }
}, { 
  timestamps: true 
});

noticeSchema.index({ isActive: 1, expiryDate: 1 });

module.exports = mongoose.model('Notice', noticeSchema);