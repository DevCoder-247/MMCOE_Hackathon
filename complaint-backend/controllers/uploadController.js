const path = require('path');

// Serve uploaded files
exports.getFile = async (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, '../uploads', filename);
    
    res.sendFile(filePath);
  } catch (error) {
    res.status(404).json({
      success: false,
      message: 'File not found'
    });
  }
};