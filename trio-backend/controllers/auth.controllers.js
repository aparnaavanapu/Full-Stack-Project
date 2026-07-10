import db from "../db/connectDb.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";


dotenv.config();

export const signup = async (request, response) => {
    const { name, email, password } = request.body;

    if (!name || !email || !password) {
        return response.status(400).json({ error: "Please fill all the fields" });
    }

    if (password.length < 6) {
        return response.status(400).json({ error: "Password is too short" });
    }

    try {
        // Check if user exists
        const checkUserQuery = "SELECT * FROM users WHERE email = $1";
        const userResult = await db.query(checkUserQuery, [email]);

        if (userResult.rows.length > 0) {
            return response.status(400).json({ error: "User already exists" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user
        const createUserQuery = `
            INSERT INTO users (name, email, password)
            VALUES ($1, $2, $3)
        `;

        await db.query(createUserQuery, [name, email, hashedPassword]);

        return response.status(201).json({
            message: "User created successfully"
        });

    } catch (err) {
        console.error(err);
        return response.status(500).json({
            error: "Database error"
        });
    }
};

export const login = async (request, response) => {
    const { email, password } = request.body;

    if (!email || !password) {
        return response.status(400).json({
            error: "Please fill all the fields"
        });
    }

    try {
        const getUserQuery = "SELECT * FROM users WHERE email = $1";

        const result = await db.query(getUserQuery, [email]);

        if (result.rows.length === 0) {
            return response.status(400).json({
                error: "Invalid User"
            });
        }

        const dbUser = result.rows[0];

        const isPasswordMatched = await bcrypt.compare(
            password,
            dbUser.password
        );

        if (!isPasswordMatched) {
            return response.status(401).json({
                error: "Invalid password"
            });
        }

        const payload = {
            email: dbUser.email,
            user_id: dbUser.id
        };

        const jwtToken = jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return response.status(200).json({
            message: "Login successful",
            jwtToken
        });

    } catch (err) {
        console.error(err);
        return response.status(500).json({
            error: "Database error"
        });
    }
};