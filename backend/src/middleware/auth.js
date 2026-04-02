const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authenticate = async (req, res, next) => {
    let token = req.header('Authorization');
    if (!token) return res.status(401).json({ message: 'Access denied' });

    // Accept "Bearer <token>" or raw token
    if (token.startsWith('Bearer ')) {
        token = token.split(' ')[1];
    }

    const secret = process.env.JWT_SECRET || 'secret';
    try {
        const verified = jwt.verify(token, secret);
        req.user = await User.findById(verified.id).select('-password');
        next();
    } catch (error) {
        res.status(401).json({ message: 'Invalid token' });
    }
};

module.exports = authenticate;