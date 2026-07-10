import db from "../db/connectDb.js";

export const updateRestaurant = async (request, response) => {
    try {
        const { cuisines, delivery_timings, open_days } = request.body;
        const profile_photo = request.file ? request.file.path : null;
        const user_id = request.user.user_id;

        // Get restaurant id
        const restaurantResult = await db.query(
            `SELECT id
             FROM restaurants
             WHERE user_id = $1`,
            [user_id]
        );

        if (restaurantResult.rows.length === 0) {
            return response.status(404).json({
                error: "Restaurant not found for user"
            });
        }

        const restaurant_id = restaurantResult.rows[0].id;

        // Check if profile exists
        const profileResult = await db.query(
            `SELECT id
             FROM restaurant_profiles
             WHERE restaurant_id = $1`,
            [restaurant_id]
        );

        // Create profile if it doesn't exist
        if (profileResult.rows.length === 0) {
            await db.query(
                `INSERT INTO restaurant_profiles (restaurant_id)
                 VALUES ($1)`,
                [restaurant_id]
            );
        }

        const cuisinesStr = JSON.stringify(JSON.parse(cuisines));
        const timingsStr = JSON.stringify(JSON.parse(delivery_timings));
        const openDaysStr = JSON.stringify(JSON.parse(open_days));

        await db.query(
            `UPDATE restaurant_profiles
             SET
                profile_photo = $1,
                cuisines = $2,
                delivery_timings = $3,
                open_days = $4
             WHERE restaurant_id = $5`,
            [
                profile_photo,
                cuisinesStr,
                timingsStr,
                openDaysStr,
                restaurant_id
            ]
        );

        return response.status(200).json({
            message: "Profile updated successfully"
        });

    } catch (err) {
        console.error(err);

        return response.status(500).json({
            error: "Database error"
        });
    }
};


// Controller to fetch restaurant details by Id
export const getRestaurantById = async (req, res) => {
    const { id } = req.params;

    const query = `
        SELECT *
        FROM restaurants
        WHERE id = $1
    `;

    try {
        const result = await db.query(query, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Restaurant not found"
            });
        }

        return res.status(200).json(result.rows[0]);

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            error: "Database error"
        });
    }
};
