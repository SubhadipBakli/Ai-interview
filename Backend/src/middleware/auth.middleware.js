import BlacklistToken from "../models/blacklistToken.model.js";
import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

// 1. Validate registration input
export const validateRegister = (req, res, next) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            message: "Password must be at least 6 characters"
        });
    }

    next();
};


// 2. Check whether user already exists
export const checkUserExists = async (req, res, next) => {
    try {
        const { username, email } = req.body;

        const existingUser = await userModel.findOne({
            $or: [
                { username },
                { email }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Username or email already exists"
            });
        }

        next();

    } catch (error) {
        res.status(500).json({
            message: "Database error",
            error: error.message
        });
    }
};





// 1. Validate login input
export const validateLogin = (req, res, next) => {
    // console.log("LOGIN BODY:", req.body);
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    next();
};


// 2. Find user and verify password

export const findUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // console.log("1. Finding user...");

        const user = await userModel.findOne({ email });

        // console.log("2. User found:", !!user);

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        //  console.log("3. Comparing password...");

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );
        // console.log("4. Password valid:", isPasswordValid);
        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Store user data for the next middleware/controller
        req.user = user;

        next();

    } catch (error) {
        console.error("LOGIN ERROR:", error);
        return res.status(500).json({
            message: "Login verification failed",
            error: error.message
        });
    }
};


