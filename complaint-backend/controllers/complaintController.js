const Complaint = require('../models/Complaint');

// Create new complaint
exports.createComplaint = async (req, res) => {
  try {
    const { category, description, location } = req.body;
    
    const complaintData = {
      user: req.user.id,
      category,
      description,
      location: location ? JSON.parse(location) : null
    };

    // Handle file uploads
    if (req.files && req.files.length > 0) {
      complaintData.evidence = req.files.map(file => ({
        filename: file.filename,
        originalName: file.originalname,
        mimetype: file.mimetype,
        path: file.path,
        location: file.location ? JSON.parse(file.location) : null
      }));
    }

    const complaint = await Complaint.create(complaintData);

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: {
        complaint: {
          id: complaint.complaintId,
          category: complaint.category,
          description: complaint.description,
          status: complaint.status,
          createdAt: complaint.createdAt
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating complaint',
      error: error.message
    });
  }
};

// Get all complaints for a user
exports.getUserComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .select('complaintId category description status createdAt statusUpdates');

    res.status(200).json({
      success: true,
      data: {
        complaints,
        count: complaints.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching complaints',
      error: error.message
    });
  }
};

// Get single complaint
exports.getComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({
      complaintId: req.params.id,
      user: req.user.id
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        complaint
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching complaint',
      error: error.message
    });
  }
};

// Update complaint status (Admin functionality - extended)
exports.updateComplaintStatus = async (req, res) => {
  try {
    const { status, description } = req.body;
    
    const complaint = await Complaint.findOneAndUpdate(
      { complaintId: req.params.id },
      { 
        status,
        $push: {
          statusUpdates: {
            status,
            description: description || `Status changed to ${status}`
          }
        }
      },
      { new: true }
    );

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Complaint status updated successfully',
      data: {
        complaint
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating complaint status',
      error: error.message
    });
  }
};