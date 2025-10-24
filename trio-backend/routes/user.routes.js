import express from "express";
import { verifyToken } from "../middlewares/authMiddleware.js";
import {getAddress ,saveAddress ,updateAddress} from "../controllers/user.controller.js";


const UserRouter =express.Router();
UserRouter.get("/address",verifyToken,getAddress);
UserRouter.post("/address",verifyToken,saveAddress);
UserRouter.put("/address",verifyToken,updateAddress);


export default UserRouter;

