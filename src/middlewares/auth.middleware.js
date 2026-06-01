import jwt from 'jsonwebtoken';
import config from '../config/config.js';

export const authMiddleware = (req, res, next) => {
    try{
        let token = req.cookies?.token;
        if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if(!token){
            return res.status(401).json({message: 'Unauthorized'});
        }
        const decodedToken = jwt.verify(token, config.JWT_SECRET);
        if (!decodedToken) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        req.userId = decodedToken.id;
        req.userRole = decodedToken.role;
        next();
    }catch(error){
        return res.status(500).json({message: error.message});
    }
}