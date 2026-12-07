const mongoose = require('mongoose');
const Trip = require('../models/travlr'); // Register model
const Model = mongoose.model('trips');

// GET /api/trips - return all trips
const tripsList = async (req, res) => {
    try {
        const q = await Model
            .find({})
            .exec();

        return res
            .status(200)
            .json(q);
    } catch (err) {
        console.error('Error retrieving trips:', err);

        return res
            .status(500)
            .json({ message: 'Unable to retrieve trips.' });
    }
};

// GET /api/trips/:tripCode - return trips with the specified tripCode
const tripsFindByCode = async (req, res) => {
    try {
        const q = await Model
            .find({ code: req.params.tripCode })
            .exec();

        if (q.length === 0) {
            return res
                .status(404)
                .json({ message: 'Trip not found.' });
        }

        return res
            .status(200)
            .json(q);
    } catch (err) {
        console.error('Error retrieving trip:', err);

        return res
            .status(500)
            .json({ message: 'Unable to retrieve trip.' });
    }
};

module.exports = {
    tripsList,
    tripsFindByCode
};