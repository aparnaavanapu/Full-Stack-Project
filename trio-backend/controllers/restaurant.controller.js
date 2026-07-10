import db from "../db/connectDb.js";

export const registerRestaurant = async (request, response) => {
    const { name, address, phone } = request.body;

    if (!request.user || !request.user.user_id) {
        return response.status(401).json({
            error: "Unauthorized: User ID missing"
        });
    }

    const user_id = request.user.user_id;

    if (!name || !address || !phone) {
        return response.status(400).json({
            error: "Please fill all the fields"
        });
    }

    try {
        const registerQuery = `
            INSERT INTO restaurants
            (user_id, name, address, phone)
            VALUES ($1, $2, $3, $4)
            RETURNING id
        `;

        const result = await db.query(registerQuery, [
            user_id,
            name,
            address,
            phone
        ]);

        return response.status(201).json({
            message: "Restaurant added successfully",
            id: result.rows[0].id
        });

    } catch (err) {
        console.error("Database error:", err);

        return response.status(500).json({
            error: "Database error"
        });
    }
};
export const getRestaurantDetails = async (req, res) => {
    const user_id = req.user.user_id;

    const query = `
        SELECT *
        FROM restaurants
        WHERE user_id = $1
    `;

    try {
        const result = await db.query(query, [user_id]);

        if (result.rows.length > 0) {
            return res.status(200).json({
                registered: true,
                restaurants: result.rows
            });
        }

        return res.status(200).json({
            registered: false
        });

    } catch (err) {
        console.error("Database error:", err);

        return res.status(500).json({
            error: "Database error"
        });
    }
};


export const getRestaurants = async (req, res) => {

    const query = `
        SELECT
            r.id,
            r.name AS restaurant_name,
            r.address AS location,
            rp.profile_photo
        FROM restaurants r
        LEFT JOIN restaurant_profiles rp
            ON r.id = rp.restaurant_id
    `;

    try {

        const result = await db.query(query);

        return res.status(200).json({
            restaurants: result.rows
        });

    } catch (err) {

        console.error("Database error:", err);

        return res.status(500).json({
            error: "Database error"
        });

    }
};

