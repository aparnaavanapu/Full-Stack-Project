import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config(); // Load environment variables

export const verifyToken = (req, res, next) => {
    const token = req.header("Authorization")?.split(" ")[1]; // Extract token

    if (!token) {
        return res.status(403).json({ error: "Access denied" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log("Decoded Token:", decoded); // ✅ Debugging log

        if (!decoded.user_id) {
            return res.status(401).json({ error: "Unauthorized: User ID missing" });
        }

        req.user = decoded; // Attach user details to request
        next();
    } catch (error) {
        return res.status(401).json({ error: "Invalid token" });
    }
};
