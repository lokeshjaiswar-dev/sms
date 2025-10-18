const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
  residentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  flatNumber: {
    type: String,
    required: true
  },
  type: { 
    type: String, 
    enum: ['maintenance', 'water', 'electricity', 'parking', 'other'], 
    required: true 
  },
  amount: { 
    type: Number, 
    required: [true, 'Amount is required'],
    min: 0
  },
  dueDate: { 
    type: Date, 
    required: [true, 'Due date is required'] 
  },
  generatedDate: { 
    type: Date, 
    default: Date.now 
  },
  status: { 
    type: String, 
    enum: ['pending', 'paid', 'overdue'], 
    default: 'pending' 
  },
  paymentDate: Date,
  transactionId: String,
  description: String,
  month: {
    type: String,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Bill', billSchema);