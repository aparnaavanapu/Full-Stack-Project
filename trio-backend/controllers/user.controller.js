import db from "../db/connectDb.js";
// Get Address
export const getAddress = async (req, res) => {
    const user_id = req.user.user_id;

    const query = `
        SELECT *
        FROM user_addresses
        WHERE user_id = $1
        LIMIT 1
    `;

    try {
        const result = await db.query(query, [user_id]);

        if (result.rows.length === 0) {
            return res.status(200).json({
                address: null,
                phone: null
            });
        }

        return res.status(200).json({
            address: result.rows[0]
        });

    } catch (err) {
        console.error("Database error:", err);

        return res.status(500).json({
            error: "Database error"
        });
    }
};


// Save address first time
export const saveAddress = async (req, res) => {
    const user_id = req.user.user_id;
    const { address, phone } = req.body;

    if (!address || !phone) {
        return res.status(400).json({
            error: "Address and phone number are required"
        });
    }

    const insertQuery = `
        INSERT INTO user_addresses
        (user_id, address, phone)
        VALUES ($1, $2, $3)
    `;

    try {
        await db.query(insertQuery, [
            user_id,
            address,
            phone
        ]);

        return res.status(200).json({
            message: "Address saved successfully"
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            error: "Error saving address"
        });
    }
};


// Update address
export const updateAddress = async (req, res) => {
    const user_id = req.user.user_id;
    const { address, phone } = req.body;

    if (!address || !phone) {
        return res.status(400).json({
            error: "Address and phone number are required"
        });
    }

    const updateQuery = `
        UPDATE user_addresses
        SET
            address = $1,
            phone = $2
        WHERE user_id = $3
    `;

    try {
        const result = await db.query(updateQuery, [
            address,
            phone,
            user_id
        ]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: "Address not found"
            });
        }

        return res.status(200).json({
            message: "Address updated successfully"
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            error: "Error updating address"
        });
    }
};