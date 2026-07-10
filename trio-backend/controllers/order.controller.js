import db from "../db/connectDb.js";

export const placeOrder = async (req, res) => {
    const client = await db.connect();

    try {
        const userId = req.user.user_id;

        const {
            cart_id,
            restaurant_id,
            address,
            phone,
            total_amount,
            payment_method
        } = req.body;

        if (!cart_id || !restaurant_id || !address || !phone || !total_amount) {
            return res.status(400).json({
                error: "Missing required fields"
            });
        }

        await client.query("BEGIN");

        // Step 1: Get cart items
        const cartResult = await client.query(
            `SELECT *
             FROM cart_items
             WHERE cart_id = $1`,
            [cart_id]
        );

        if (cartResult.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                error: "Cart is empty"
            });
        }

        // Step 2: Create order
        const orderResult = await client.query(
            `INSERT INTO orders
            (
                user_id,
                restaurant_id,
                total_amount,
                status,
                delivery_address
            )
            VALUES
            ($1,$2,$3,'PENDING',$4)
            RETURNING order_id`,
            [
                userId,
                restaurant_id,
                total_amount,
                address
            ]
        );

        const orderId = orderResult.rows[0].order_id;

        // Step 3: Insert order items
        for (const item of cartResult.rows) {

            await client.query(
                `INSERT INTO order_items
                (
                    order_id,
                    item_id,
                    option_type,
                    quantity,
                    notes,
                    price,
                    total_price
                )
                VALUES
                ($1,$2,$3,$4,$5,$6,$7)`,
                [
                    orderId,
                    item.item_id,
                    item.option_type,
                    item.quantity,
                    item.notes,
                    item.total_price / item.quantity,
                    item.total_price
                ]
            );

        }

        // Step 4: Delete cart items
        await client.query(
            `DELETE FROM cart_items
             WHERE cart_id = $1`,
            [cart_id]
        );

        // Step 5: Optional transaction record
        await client.query(
            `INSERT INTO transactions
            (
                order_id,
                payment_method,
                payment_status,
                amount
            )
            VALUES
            ($1,$2,'PENDING',$3)`,
            [
                orderId,
                payment_method || "COD",
                total_amount
            ]
        );

        await client.query("COMMIT");

        return res.status(201).json({
            message: "Order placed successfully",
            orderId
        });

    } catch (err) {

        await client.query("ROLLBACK");

        console.error(err);

        return res.status(500).json({
            error: "Something went wrong while placing the order"
        });

    } finally {
        client.release();
    }
};
