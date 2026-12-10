const express = require('express');
const Internship = require('../models/Internship');
const auth = require('../middleware/auth');

const router = express.Router();

 
router.use(auth);


router.get('/', async function (req, res) {
  try {
    const list = await Internship.find({ user: req.userId }).sort({ appliedDate: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});


router.post('/', async function (req, res) {
  try {
    const { company, role, status, appliedDate, link, notes } = req.body;

    if (!company || !role) {
      return res.status(400).json({ message: 'Company and role are required' });
    }

    const internship = await Internship.create({
      user: req.userId,
      company: company,
      role: role,
      status: status,
      appliedDate: appliedDate || Date.now(),
      link: link,
      notes: notes
    });

    res.status(201).json(internship);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});


router.put('/:id', async function (req, res) {
  try {
    const internship = await Internship.findById(req.params.id);

    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }


    if (internship.user.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not allowed' });
    }

    internship.company = req.body.company || internship.company;
    internship.role = req.body.role || internship.role;
    internship.status = req.body.status || internship.status;
    internship.appliedDate = req.body.appliedDate || internship.appliedDate;
    internship.link = req.body.link;
    internship.notes = req.body.notes;

    await internship.save();
    res.json(internship);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});


router.delete('/:id', async function (req, res) {
  try {
    const internship = await Internship.findById(req.params.id);

    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }

    if (internship.user.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not allowed' });
    }

    await internship.deleteOne();
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
