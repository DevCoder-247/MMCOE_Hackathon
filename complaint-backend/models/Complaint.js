// models/Complaint.js - UPDATED
const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema({
  filename: String,
  originalName: String,
  mimetype: String,
  path: String,
  location: {
    latitude: Number,
    longitude: Number,
    address: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const complaintSchema = new mongoose.Schema({
  complaintId: {
    type: String,
    unique: true,
    sparse: true // Changed to sparse to handle temporary null values
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: [
      'Road & Infrastructure',
      'Water & Sanitation',
      'Waste Management',
      'Public Safety',
      'Noise Complaints',
      'Other'
    ]
  },
  description: String,
  location: {
    latitude: Number,
    longitude: Number,
    address: String
  },
  evidence: [evidenceSchema],
  status: {
    type: String,
    enum: ['Submitted', 'Under Review', 'In Progress', 'Resolved', 'Closed'],
    default: 'Submitted'
  },
  statusUpdates: [{
    status: String,
    description: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Generate complaint ID before saving - FIXED
complaintSchema.pre('save', async function(next) {
  if (this.isNew && !this.complaintId) {
    try {
      const year = new Date().getFullYear();
      
      // Get the count of complaints for this year
      const startOfYear = new Date(year, 0, 1);
      const count = await mongoose.model('Complaint').countDocuments({
        createdAt: { $gte: startOfYear }
      });
      
      this.complaintId = `CMP-${year}-${(count + 1).toString().padStart(6, '0')}`;
      
      // Add initial status update
      this.statusUpdates.push({
        status: 'Submitted',
        description: 'Complaint submitted successfully'
      });
      
      console.log('Generated complaint ID:', this.complaintId);
    } catch (error) {
      console.error('Error generating complaint ID:', error);
      // Generate a fallback ID
      this.complaintId = `CMP-${year}-${Date.now()}`;
    }
  }
  next();
});

// Alternative: Generate ID without async operations
complaintSchema.pre('validate', function(next) {
  if (this.isNew && !this.complaintId) {
    const year = new Date().getFullYear();
    const timestamp = Date.now().toString().slice(-6);
    this.complaintId = `CMP-${year}-${timestamp}`;
    console.log('Generated complaint ID (validate):', this.complaintId);
  }
  next();
});

module.exports = mongoose.model('Complaint', complaintSchema);