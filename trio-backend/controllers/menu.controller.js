import db from "../db/connectDb.js";
import { cloudinary } from "../middlewares/menuImageStorage.js"; // or correct path


export const addMenuItem = async (req, res) => {
    const { name, description, price, availability, category } = req.body;
    const userId = req.user.user_id;

    const image_url = req.file.path;
    const cloudinary_id = req.file.filename;

    try {

        // Get restaurant id
        const restaurantResult = await db.query(
            "SELECT id FROM restaurants WHERE user_id = $1",
            [userId]
        );

        if (restaurantResult.rows.length === 0) {
            return res.status(403).json({
                error: "Restaurant not found"
            });
        }

        const restaurant_id = restaurantResult.rows[0].id;

        // Insert menu item
        const insertQuery = `
            INSERT INTO restaurant_menu_items
            (
                restaurant_id,
                name,
                image_url,
                price,
                description,
                cuisine_type,
                availability,
                cloudinary_id
            )
            VALUES
            ($1,$2,$3,$4,$5,$6,$7,$8)
            RETURNING id
        `;

        const result = await db.query(insertQuery, [
            restaurant_id,
            name,
            image_url,
            price,
            description,
            category,
            availability,
            cloudinary_id
        ]);

        return res.status(201).json({
            message: "Menu item added successfully",
            item_id: result.rows[0].id
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            error: "Database error"
        });
    }
};


export const getMenuItems = async (req, res) => {
    const userId = req.user.user_id;

    console.log(userId);

    const query = `
        SELECT rmi.*
        FROM restaurant_menu_items rmi
        JOIN restaurants r
            ON rmi.restaurant_id = r.id
        WHERE r.user_id = $1
    `;

    try {
        const result = await db.query(query, [userId]);

        if (result.rows.length === 0) {
            return res.status(200).json({
                message: "No menu items found",
                menuItems: []
            });
        }

        return res.status(200).json({
            message: "Menu items retrieved successfully",
            menuItems: result.rows
        });

    } catch (err) {
        console.error("Database error:", err);

        return res.status(500).json({
            error: "Database error"
        });
    }
};


export const updateMenuItem = async (req, res) => {
    const { name, price, description } = req.body;
    const itemId = req.params.id;

    try {

        // Get current image details
        const currentResult = await db.query(
            `SELECT image_url, cloudinary_id
             FROM restaurant_menu_items
             WHERE id = $1`,
            [itemId]
        );

        if (currentResult.rows.length === 0) {
            return res.status(404).json({
                error: "Menu item not found"
            });
        }

        const currentItem = currentResult.rows[0];

        let imageUrl = currentItem.image_url;
        let cloudinaryId = currentItem.cloudinary_id;

        // Delete old image if a new one is uploaded
        if (req.file) {

            if (cloudinaryId) {
                await cloudinary.uploader.destroy(cloudinaryId);
            }

            imageUrl = req.file.path;
            cloudinaryId = req.file.filename;
        }

        // Update menu item
        const updateQuery = `
            UPDATE restaurant_menu_items
            SET
                name = $1,
                price = $2,
                description = $3,
                image_url = $4,
                cloudinary_id = $5
            WHERE id = $6
        `;

        await db.query(updateQuery, [
            name,
            price,
            description,
            imageUrl,
            cloudinaryId,
            itemId
        ]);

        return res.status(200).json({
            message: "Menu item updated successfully"
        });

    } catch (err) {
        console.error("Database error:", err);

        return res.status(500).json({
            error: "Failed to update menu item"
        });
    }
};

export const deleteMenuItem = async (req, res) => {
    const itemId = req.params.id;

    try {

        // Get menu item
        const result = await db.query(
            `SELECT cloudinary_id
             FROM restaurant_menu_items
             WHERE id = $1`,
            [itemId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Menu item not found"
            });
        }

        const cloudinaryId = result.rows[0].cloudinary_id;

        // Delete image from Cloudinary
        if (cloudinaryId) {
            await cloudinary.uploader.destroy(cloudinaryId);
        }

        // Delete menu item
        const deleteResult = await db.query(
            `DELETE FROM restaurant_menu_items
             WHERE id = $1`,
            [itemId]
        );

        if (deleteResult.rowCount === 0) {
            return res.status(404).json({
                error: "Menu item not found"
            });
        }

        return res.status(200).json({
            message: "Menu item deleted successfully"
        });

    } catch (err) {
        console.error("Database error:", err);

        return res.status(500).json({
            error: "Database error"
        });
    }
};


export const updateMenuAvailability = async (req, res) => {
    const { availability } = req.body;
    const itemId = req.params.id;

    const query = `
        UPDATE restaurant_menu_items
        SET availability = $1
        WHERE id = $2
    `;

    try {
        const result = await db.query(query, [availability, itemId]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: "Menu item not found"
            });
        }

        return res.status(200).json({
            message: "Availability updated successfully"
        });

    } catch (err) {
        console.error("Database error:", err);

        return res.status(500).json({
            error: "Database error"
        });
    }
};

//For all type of customers
export const getRestaurantMenu = async (req, res) => {
    const { restaurantId } = req.params;

    const query = `
        SELECT *
        FROM restaurant_menu_items
        WHERE restaurant_id = $1
    `;

    try {
        const result = await db.query(query, [restaurantId]);

        if (result.rows.length === 0) {
            return res.status(200).json({
                message: "No menu items found",
                menuItems: []
            });
        }

        return res.status(200).json({
            message: "Menu items retrieved successfully",
            menuItems: result.rows
        });

    } catch (err) {
        console.error("Database error:", err);

        return res.status(500).json({
            error: "Database error"
        });
    }
};
