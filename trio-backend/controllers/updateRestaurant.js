import db from "../db/connectDb.js";

export const updateRestaurant = async (request, response) => {
    console.log("Received request body:", request.body);

    const { cuisines, delivery_timings, open_days } = request.body;
    const profile_photo = request.file ? request.file.path : null;    // 'path' gives you the Cloudinary-hosted URL
    const user_id = request.user.user_id;

    const getRestaurantIdQuery = "SELECT id FROM restaurants WHERE user_id = ?";
    db.query(getRestaurantIdQuery, [user_id], (err, results) => {
        if (err) {
            console.error("Error fetching restaurant_id:", err);
            return response.status(500).json({ error: "Database error" });
        }

        if (results.length === 0) {
            return response.status(404).json({ error: "Restaurant not found for user" });
        }

        const restaurant_id = results[0].id;

        // Step 2: Check if restaurant_profiles exists
        const checkDetailsQuery = "SELECT * FROM restaurant_profiles WHERE restaurant_id = ?";
        db.query(checkDetailsQuery, [restaurant_id], (err, checkResults) => {
            if (err) {
                return response.status(500).json({ error: "Database error" });
            }

            // Step 3: If not, insert a row
            if (checkResults.length === 0) {
                const insertQuery = "INSERT INTO restaurant_profiles (restaurant_id) VALUES (?)";
                db.query(insertQuery, [restaurant_id], (err, insertResult) => {
                    if (err) {
                        return response.status(500).json({ error: "Insert error" });
                    }
                    updateProfile(); // continue after insert
                });
            } else {
                updateProfile(); // continue directly
            }

            // Step 4: Perform update
            function updateProfile() {
                const cuisinesStr = JSON.stringify(JSON.parse(cuisines));
                const timingsStr = JSON.stringify(JSON.parse(delivery_timings));
                const openDaysStr = JSON.stringify(JSON.parse(open_days));

                const updateQuery = `
                    UPDATE restaurant_profiles 
                    SET profile_photo=?, cuisines=?, delivery_timings=?, open_days=?
                    WHERE restaurant_id=?`;

                db.query(updateQuery, [profile_photo, cuisinesStr, timingsStr, openDaysStr, restaurant_id], (err, updateResults) => {
                    if (err) {
                        console.error("Database update error:", err);
                        return response.status(500).json({ error: "Database error" });
                    }

                    return response.status(200).json({ message: "Profile updated successfully" });
                });
            }
        });
    });
};


// Controller to fetch restaurant details by Id
export const getRestaurantById = (req, res) => {
    const { id } = req.params;
    const query = "SELECT * FROM restaurants WHERE id = ?";
    db.query(query, [id], (err, results) => {
        if (err) return res.status(500).json({ error: "Database error" });
        if (results.length === 0) return res.status(404).json({ error: "Restaurant not found" });
        return res.status(200).json(results[0]);
    });
};
