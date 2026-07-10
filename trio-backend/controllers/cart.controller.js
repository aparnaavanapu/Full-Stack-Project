import db from "../db/connectDb.js";

export const addToCart = async (request, response) => {
    const user_id = request.user.user_id;
    const { item_id, option_type, quantity, notes, total_price } = request.body;

    if (!item_id || !quantity || !total_price) {
        return response.status(400).json({
            error: "Please provide all required fields"
        });
    }

    try {
        // Get restaurant id
        const restaurantResult = await db.query(
            `SELECT restaurant_id
             FROM restaurant_menu_items
             WHERE id = $1`,
            [item_id]
        );

        if (restaurantResult.rows.length === 0) {
            return response.status(404).json({
                error: "Item not found"
            });
        }

        const restaurantId = restaurantResult.rows[0].restaurant_id;

        // Check if cart already exists
        const cartResult = await db.query(
            `SELECT cart_id
             FROM cart
             WHERE user_id = $1
             AND restaurant_id = $2`,
            [user_id, restaurantId]
        );

        let cartId;

        if (cartResult.rows.length === 0) {

            // Create cart and get cart_id directly
            const newCart = await db.query(
                `INSERT INTO cart (user_id, restaurant_id)
                 VALUES ($1, $2)
                 RETURNING cart_id`,
                [user_id, restaurantId]
            );

            cartId = newCart.rows[0].cart_id;

        } else {

            cartId = cartResult.rows[0].cart_id;

        }

        // Insert cart item
        await db.query(
            `INSERT INTO cart_items
            (cart_id, item_id, option_type, quantity, notes, total_price)
            VALUES ($1, $2, $3, $4, $5, $6)`,
            [
                cartId,
                item_id,
                option_type || null,
                quantity || 1,
                notes || null,
                total_price
            ]
        );

        return response.status(200).json({
            message: "Item added to cart"
        });

    } catch (err) {
        console.error(err);
        return response.status(500).json({
            error: "Database error"
        });
    }
};

export const getCartItems = async (request, response) => {
    const user_id = request.user.user_id;

    const query = `
        SELECT
            ci.cart_item_id,
            ci.cart_id,
            ci.item_id,
            ci.quantity,
            ci.total_price,
            rmi.name,
            rmi.price AS base_price,
            rmi.image_url,
            c.restaurant_id
        FROM cart_items ci
        JOIN cart c
            ON ci.cart_id = c.cart_id
        JOIN restaurant_menu_items rmi
            ON ci.item_id = rmi.id
        WHERE c.user_id = $1
    `;

    try {
        const result = await db.query(query, [user_id]);

        if (result.rows.length === 0) {
            return response.status(200).json({
                message: "Cart is empty",
                cartItems: []
            });
        }

        const totalAmount = result.rows.reduce(
            (sum, item) => sum + Number(item.total_price),
            0
        );

        return response.status(200).json({
            message: "Cart fetched successfully",
            cartItems: result.rows,
            totalAmount
        });

    } catch (err) {
        console.error(err);
        return response.status(500).json({
            error: "Database error"
        });
    }
};

export const increaseQuantity = async (req, res) => {
    const user_id = req.user.user_id;
    const { cartItemId } = req.params;

    const query = `
        UPDATE cart_items ci
        SET
            quantity = ci.quantity + 1,
            total_price = (ci.quantity + 1) * rmi.price
        FROM cart c
        JOIN restaurant_menu_items rmi
            ON ci.item_id = rmi.id
        WHERE
            ci.cart_id = c.cart_id
            AND c.user_id = $1
            AND ci.cart_item_id = $2
    `;

    try {
        const result = await db.query(query, [user_id, cartItemId]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: "Cart item not found"
            });
        }

        return res.status(200).json({
            message: "Quantity increased successfully"
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: "Error increasing quantity"
        });
    }
};

export const decreaseQuantity = async (req, res) => {
    const user_id = req.user.user_id;
    const { cartItemId } = req.params;

    const query = `
        UPDATE cart_items ci
        SET
            quantity = ci.quantity - 1,
            total_price = (ci.quantity - 1) * rmi.price
        FROM cart c,
             restaurant_menu_items rmi
        WHERE
            ci.cart_id = c.cart_id
            AND ci.item_id = rmi.id
            AND ci.cart_item_id = $1
            AND c.user_id = $2
            AND ci.quantity > 1
    `;

    try {
        const result = await db.query(query, [cartItemId, user_id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: "Cart item not found or quantity already at minimum"
            });
        }

        return res.status(200).json({
            message: "Quantity decreased successfully"
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: "Error decreasing quantity"
        });
    }
};

 export const deleteCartItem = async (req, res) => {
    const user_id = req.user.user_id;
    const { cartItemId } = req.params;

    const query = `
        DELETE FROM cart_items ci
        USING cart c
        WHERE
            ci.cart_id = c.cart_id
            AND ci.cart_item_id = $1
            AND c.user_id = $2
    `;

    try {
        const result = await db.query(query, [cartItemId, user_id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: "Cart item not found"
            });
        }

        return res.status(200).json({
            message: "Cart item deleted successfully"
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: "Error deleting cart item"
        });
    }
};