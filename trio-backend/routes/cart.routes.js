import express from "express";
import {verifyToken} from '../middlewares/authMiddleware.js';
import {addToCart,getCartItems,increaseQuantity,decreaseQuantity,deleteCartItem} from '../controllers/cart.controller.js';

const CartRouter =express.Router();
CartRouter.post("/add",verifyToken,addToCart);
CartRouter.get("/",verifyToken,getCartItems);
CartRouter.put("/increase/:cartItemId",verifyToken,increaseQuantity);
CartRouter.put("/decrease/:cartItemId",verifyToken,decreaseQuantity);
CartRouter.delete("/remove/:cartItemId",verifyToken,deleteCartItem);


export default CartRouter;