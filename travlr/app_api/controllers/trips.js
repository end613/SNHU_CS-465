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

// POST /api/trips - create a new trip
const tripsAddTrip = async (req, res) => {
    try {
        const body = req.body || {};

        const tripData = {
            code: body.code,
            name: body.name,
            length: body.length,
            start: body.start,
            resort: body.resort,
            perPerson: body.perPerson,
            image: body.image,
            description: body.description
        };

        const missingFields = Object.keys(tripData).filter((field) => {
            const value = tripData[field];

            return value === undefined ||
                value === null ||
                (typeof value === 'string' && value.trim() === '');
        });

        if (missingFields.length > 0) {
            return res
                .status(400)
                .json({
                    message: `Missing required fields: ${missingFields.join(', ')}.`
                });
        }

        const newTrip = new Model(tripData);
        const savedTrip = await newTrip.save();

        return res
            .status(201)
            .json(savedTrip);
    } catch (err) {
        console.error('Error adding trip:', err);

        if (err.name === 'ValidationError' || err.name === 'CastError') {
            return res
                .status(400)
                .json({ message: err.message });
        }

        if (err.code === 11000) {
            return res
                .status(409)
                .json({
                    message: 'The trip conflicts with an existing record.'
                });
        }

        return res
            .status(500)
            .json({ message: 'Unable to add trip.' });
    }
};

// PUT /api/trips/:tripCode - update an existing trip
const tripsUpdateTrip = async (req, res) => {
    try {
        const body = req.body || {};

        const tripData = {
            code: body.code,
            name: body.name,
            length: body.length,
            start: body.start,
            resort: body.resort,
            perPerson: body.perPerson,
            image: body.image,
            description: body.description
        };

        const missingFields = Object.keys(tripData).filter((field) => {
            const value = tripData[field];

            return value === undefined ||
                value === null ||
                (typeof value === 'string' && value.trim() === '');
        });

        if (missingFields.length > 0) {
            return res
                .status(400)
                .json({
                    message: `Missing required fields: ${missingFields.join(', ')}.`
                });
        }

        if (tripData.code !== req.params.tripCode) {
            return res
                .status(400)
                .json({
                    message: 'The trip code cannot be changed when editing a trip.'
                });
        }

        const updatedTrip = await Model
            .findOneAndUpdate(
                { code: req.params.tripCode },
                { $set: tripData },
                {
                    new: true,
                    runValidators: true
                }
            )
            .exec();

        if (!updatedTrip) {
            return res
                .status(404)
                .json({ message: 'Trip not found.' });
        }

        return res
            .status(200)
            .json(updatedTrip);
    } catch (err) {
        console.error('Error updating trip:', err);

        if (err.name === 'ValidationError' || err.name === 'CastError') {
            return res
                .status(400)
                .json({ message: err.message });
        }

        if (err.code === 11000) {
            return res
                .status(409)
                .json({
                    message: 'The trip conflicts with an existing record.'
                });
        }

        return res
            .status(500)
            .json({ message: 'Unable to update trip.' });
    }
};

// DELETE /api/trips/:tripCode - delete an existing trip
const tripsDeleteTrip = async (req, res) => {
    try {
        const deletedTrip = await Model
            .findOneAndDelete({ code: req.params.tripCode })
            .exec();

        if (!deletedTrip) {
            return res
                .status(404)
                .json({ message: 'Trip not found.' });
        }

        return res.status(204).end();
    } catch (err) {
        console.error('Error deleting trip:', err);

        return res
            .status(500)
            .json({ message: 'Unable to delete trip.' });
    }
};

module.exports = {
    tripsList,
    tripsFindByCode,
    tripsAddTrip,
    tripsUpdateTrip,
    tripsDeleteTrip
};