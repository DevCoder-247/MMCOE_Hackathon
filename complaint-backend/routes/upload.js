const express = require('express');
const { getFile } = require('../controllers/uploadController');

const router = express.Router();

router.get('/:filename', getFile);

module.exports = router;