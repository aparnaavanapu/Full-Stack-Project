import db from "../db/connectDb.js";

export const addToCart =(request,response)=>{
    const user_id=request.user.user_id;
    const {item_id,option_type,quantity,notes,total_price}=request.body;

    if(!item_id || !quantity || !total_price){
        return response.status(400).json({error:"Please provide all required fields"})
    }

    // First, find restaurant_id for this item
    const getRestaurantQuery = ` SELECT restaurant_id FROM restaurant_menu_items WHERE id=?`;
    db.query(getRestaurantQuery,[item_id],(err,results)=>{
        if (err) return response.status(500).json({error:"Database error"});
        if (results.length===0) return response.status(404).json({error:"Item not found"});

        const restaurantId=results[0].restaurant_id;

        // Check if cart exists
        const findCartQuery =` SELECT * FROM cart WHERE user_id=? AND restaurant_id=?`;

        db.query(findCartQuery,[user_id,restaurantId],(err,results)=>{
            if (err) return response.status(500).json({error:"Database error"});

            if(results.length===0){
                // create new cart
                const createCartQuery =`INSERT INTO cart (user_id,restaurant_id)
                VALUES (?,?)`;

                db.query(createCartQuery,[user_id,restaurantId],(err,results)=>{
                    if (err) return response.status(500).json({error:"error creating cart"});
                    
                    //fetch new cart_id
                    const getCartIdQuery=`SELECT cart_id FROM cart WHERE user_id=? AND restaurant_id=? ORDER BY created_at DESC LIMIT 1`;
                    db.query(getCartIdQuery,[user_id,restaurantId],(err,rows)=>{
                        if (err) return response.status(500).json({error:"error fetching new cart"});
                        insertCartItem(rows[0].cart_id);
                    })
                });
            }else{
                // use existing cart
                insertCartItem(results[0].cart_id);
            }
        });

        // insert item into cart_items

        function insertCartItem(cartId){
            const insertItemQuery=`INSERT INTO cart_items (cart_id,item_id,option_type,quantity,notes,total_price)
            VALUES (?,?,?,?,?,?) 
            `;
            db.query(insertItemQuery,[cartId,item_id,option_type||null,quantity||1,notes||null,total_price],(err,results)=>{
                if (err) return response.status(500).json({error:"error adding item"});
                response.status(200).json({message:"Item added to cart"});
            });
        }





    });
};

export const getCartItems =(request,response) =>{
    const user_id =request.user.user_id;
    const query=`
    SELECT ci.cart_item_id,ci.cart_id,ci.item_id,ci.quantity,ci.total_price ,rmi.name,rmi.price AS base_price,rmi.image_url,c.restaurant_id 
    FROM cart_items ci JOIN cart c ON ci.cart_id=c.cart_id
    JOIN restaurant_menu_items rmi ON ci.item_id =rmi.id WHERE c.user_id = ?`;

    db.query(query,[user_id],(err,results)=>{
        if (err) return response.status(500).json({error:"Database error "});
        if (results.length === 0) return response.status(200).json({message: "Cart is empty",cartItems:[]});

        // Calculate total bill
        const totalAmount = results.reduce(
            (sum, item) => sum + parseFloat(item.total_price),
            0);
        response.status(200).json({message: "Cart fetched successfully", cartItems: results, totalAmount});
    })
}

export const increaseQuantity= (req,res)=>{
    const user_id =req.user.user_id;
    const {cartItemId} =req.params;

    const query = `UPDATE cart_items ci JOIN cart c ON ci.cart_id = c.cart_id
    JOIN restaurant_menu_items rmi ON ci.item_id = rmi.id 
    SET ci.quantity = ci.quantity +1 , ci.total_price = (ci.quantity +1) *rmi.price
    WHERE ci.cart_item_id = ? `;
    db.query(query,[cartItemId,user_id],(err)=>{
        if (err) return res.status(500).json({error:"error increasing quantity"});
        return res.status(200).json({message:"Quantity increased successfully"})

    });
    
}

export const decreaseQuantity = (req,res) =>{
     const user_id =req.user.user_id;
     const {cartItemId} = req.params;

     const query = `UPDATE cart_items ci JOIN cart c ON ci.cart_id = c.cart_id
     JOIN restaurant_menu_items rmi ON ci.item_id = rmi.id
     SET ci.quantity= ci.quantity-1,ci.total_price = (ci.quantity -1 ) * rmi.price
     WHERE ci.cart_item_id = ? AND c.user_id = ? AND ci.quantity >1 `;

     db.query(query,[cartItemId,user_id],(err)=>{
        if (err) return res.status(500).json({error:"error decreasing quantity"});
        res.json({message:"Quantity decreased successfully"});
     })
 }

 export const deleteCartItem = (req,res) =>{
    const user_id = req.user.user_id;
    const {cartItemId} = req.params;

    const query = `DELETE ci FROM cart_items ci JOIN cart c ON ci.cart_id = c.cart_id WHERE ci.cart_item_id = ? AND user_id = ?`;
    db.query(query,[cartItemId,user_id] , (err)=>{
        if (err) return res.status(500).json({error:"Error deleting cart item"});
        return res.status(200).json({message:"Cart item deleted successfully"});
    })
 }