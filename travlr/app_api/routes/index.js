
const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();

const tripsController = require('../controllers/trips');
const authController = require('../controllers/authentication');

// Verify JWT before permitting administrative operations.
const authenticateJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const match = authHeader && authHeader.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
        return res.status(401).json({
            message: 'Authorization token required'
        });
    }

    try {
        req.auth = jwt.verify(
            match[1],
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );
    } catch (err) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }

    return next();
};

// Public authentication endpoints.
router.post('/register', authController.register);
router.post('/login', authController.login);

// Trip collection endpoints.
router
    .route('/trips')
    .get(tripsController.tripsList)
    .post(authenticateJWT, tripsController.tripsAddTrip);

// Individual trip endpoints.
router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(authenticateJWT, tripsController.tripsUpdateTrip)
    .delete(authenticateJWT, tripsController.tripsDeleteTrip);

module.exports = router;
