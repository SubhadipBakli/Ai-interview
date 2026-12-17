
import express from "express";

import * as authControllers from "../controller/auth.controller.js";

import {
    validateRegister,
    checkUserExists,
    validateLogin,
    findUser,
} from "../middleware/auth.middleware.js";

import { authMiddleware } from "../middleware/login.middleware.js";
const authRouter = express.Router();

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */
authRouter.post(
    "/register",
    validateRegister,
    checkUserExists,
    authControllers.registerUser
);

/**
 * @route POST /api/auth/login
 * @desc Login a user
 * @access Public
 */
authRouter.post(
    "/login",
    validateLogin,
    findUser,
    authControllers.loginUser
);

/**
 * @route POST /api/auth/logout
 * @desc Logout a user
 * @access Private
 */
authRouter.post(
    "/logout",
    authMiddleware,
    authControllers.logoutUser
);

/**
 * @route GET /api/auth/profile
 * @desc Get user profile
 * @access Private
 */
authRouter.get(
    "/profile",
    authMiddleware,
    authControllers.getUserProfile
);

export default authRouter;
