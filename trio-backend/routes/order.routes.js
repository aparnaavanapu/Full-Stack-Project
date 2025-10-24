import express from "express";
import { placeOrder } from "../controllers/order.controller.js";
import {verifyToken} from '../middlewares/authMiddleware.js';
const OrderRouter = express.Router();

OrderRouter.post("/placeorder", verifyToken, placeOrder);

export default OrderRouter;
