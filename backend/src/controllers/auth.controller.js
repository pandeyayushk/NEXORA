
import User from '../models/user.model.js';
import { comparePassword, hashPassword } from '../utils/password.js';
import {generateToken} from '../utils/token.js';
import { env } from '../config/env.js';

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user already exists
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(409).json({
                success: false,
                message: 'Email already exists',
            });
        }

        // Hash the password
        const hashedPassword = await hashPassword(password);

        // Create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
        });

        // Generate JWT
        const token = generateToken(user);

        // Set authentication cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: env.NODE_ENV === 'production',
            sameSite: env.COOKIE_SAME_SITE.toLowerCase(),
            maxAge: env.JWT_ACCESS_COOKIE_MAX_AGE_MS,
        });

        return res.status(201).json({
            success: true,
            message: 'Registration successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        });

    } catch (error) {
        if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: 'Email already exists',
        });
        }
        console.error('Registration error:', error);
        return res.status(500).json({
            success: false,
            message: 'Registration failed',
        });
    }
};


export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
        }

        // Compare entered password with stored hash
        const isPasswordValid = await comparePassword(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
        }

        // Generate JWT
        const token = generateToken(user);

        // Set authentication cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: env.NODE_ENV === 'production',
            sameSite: env.COOKIE_SAME_SITE.toLowerCase(),
            maxAge: env.JWT_ACCESS_COOKIE_MAX_AGE_MS,
        });

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Login failed',
        });
    }
};

export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        return res.status(200).json({
            success: true,
            user,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch user',
        });
    }
};

export const logout = (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: env.COOKIE_SAME_SITE.toLowerCase(),
    });

    return res.status(200).json({
        success: true,
        message: 'Logout successful',
    });
};
