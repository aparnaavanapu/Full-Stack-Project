import db from "../db/connectDb.js";

export const placeOrder = (req, res) => {
    try {
        const userId = req.user.user_id;
        const { cart_id, restaurant_id, address, phone, total_amount, payment_method } = req.body;

        if (!cart_id || !restaurant_id || !address || !phone || !total_amount) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        // Step 1: Get cart items
        const getCartItems = `SELECT * FROM cart_items WHERE cart_id = ?`;
        db.query(getCartItems, [cart_id], (err, cartItems) => {
            if (err) return res.status(500).json({ error: "Database error fetching cart items" });

            if (!cartItems || cartItems.length === 0) {
                return res.status(400).json({ error: "Cart is empty" });
            }

            // Step 2: Insert into orders
            const orderSql = `
                INSERT INTO orders (user_id, restaurant_id, total_amount, status, delivery_address, created_at)
                VALUES (?, ?, ?, 'PENDING', ?, NOW())
            `;
            db.query(orderSql, [userId, restaurant_id, total_amount, address], (err, result) => {
                if (err) return res.status(500).json({ error: "Database error placing order" });

                const orderId = result.insertId;

                // Step 3: Insert items into order_items
                const itemSql = `
                    INSERT INTO order_items (order_id, item_id, option_type, quantity, notes, price, total_price)
                    VALUES ?
                `;

                // Prepare bulk values
                const values = cartItems.map(item => [
                    orderId,
                    item.item_id,
                    item.option_type,
                    item.quantity,
                    item.notes,
                    item.total_price / item.quantity, // unit price
                    item.total_price
                ]);

                db.query(itemSql, [values], (err) => {
                    if (err) return res.status(500).json({ error: "Database error inserting order items" });

                    // Step 4: Clear the cart
                    db.query(`DELETE FROM cart_items WHERE cart_id = ?`, [cart_id], (err) => {
                        if (err) return res.status(500).json({ error: "Database error clearing cart" });

                        return res.status(201).json({
                            message: "Order placed successfully",
                            orderId
                        });
                    });
                });
            });
        });
    } catch (error) {
        console.error("Error placing order:", error);
        res.status(500).json({ error: "Something went wrong while placing the order" });
    }
};
