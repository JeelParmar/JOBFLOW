const express = require('express');
const Application = require('../model/application');
const { protect } = require('../middleware/authmiddleware');

const router = express.Router();

// All routes below require a valid JWT token
router.use(protect);

// GET /api/applications — Fetch all applications for the logged-in user
router.get('/', async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/applications — Create a new job application
router.post('/', async (req, res) => {
  try {
    const { companyName, roleTitle, status, jobUrl, appliedDate, salaryRange, notes } =
      req.body;

    if (!companyName || !roleTitle) {
      return res
        .status(400)
        .json({ message: 'Company name and role title are required' });
    }

    const application = await Application.create({
      userId: req.user.id,
      companyName,
      roleTitle,
      status,
      jobUrl,
      appliedDate,
      salaryRange,
      notes,
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/applications/:id — Update an application (status, notes, etc.)
router.put('/:id', async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const updated = await Application.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/applications/:id — Delete an application
router.delete('/:id', async (req, res) => {
  try {
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.json({ message: 'Application deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;