import BlacklistToken from "../models/blacklistToken.model.js";
import jwt from "jsonwebtoken";

export const authMiddleware = async (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const isBlacklisted = await BlacklistToken.findOne({
            token
        });

        if (isBlacklisted) {
            return res.status(401).json({
                message: "Token expired or logged out"
            });
        }

        req.user = {
            _id: decoded.id,
            role: decoded.role
        };

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Unauthorized. Please login again."
        });
    }
};