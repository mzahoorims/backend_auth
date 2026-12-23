
// const jwt = require('jsonwebtoken');

// function authMiddleware(req, res, next) {
//     try {
//         const authHeader = req.headers.authorization;

//         if (!authHeader || !authHeader.startsWith('Bearer ')) {
//             return res.status(401).json({
//                 status: 'error',
//                 message: 'Authentication token required'
//             });
//         }

//         const token = authHeader.split(' ')[1];

//         const decoded = jwt.verify(
//             token,
//             process.env.JWT_SECRET
//         );

//         req.user = decoded;

//         next();

//     } catch (error) {
//         return res.status(401).json({
//             status: 'error',
//             message: 'Invalid or expired token'
//         });
//     }
// }

// module.exports = authMiddleware;




const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                status: 'error',
                message: 'Authorization token is required'
            });
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const userId = decoded.id || decoded.userId || decoded._id;

        if (!userId) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid token payload'
            });
        }

        req.userId = userId;

        next();

    } catch (error) {
        return res.status(401).json({
            status: 'error',
            message: 'Invalid or expired token'
        });
    }
};

module.exports = authMiddleware;
