import {addMenuItem,getMenuItems,updateMenuItem,deleteMenuItem,updateMenuAvailability,getRestaurantMenu} from "../controllers/menu.controller.js";
import express from "express";
import { verifyToken } from "../middlewares/authMiddleware.js";
import menuUpload from "../middlewares/menuUpload.js";


const MenuRouter =express.Router();

// add new menu item
MenuRouter.post("/add-item",verifyToken,menuUpload.single("image_url"),addMenuItem);

//get menu items by restaurant id
MenuRouter.get("/get-items",verifyToken,getMenuItems);

//Update menu item
MenuRouter.put("/update-item/:id",verifyToken,menuUpload.single("image_url"),updateMenuItem);

//Delete menu item
MenuRouter.delete("/delete-item/:id",verifyToken,deleteMenuItem);

//Update menu availability
MenuRouter.put("/update-availability/:id",verifyToken,updateMenuAvailability);

//get menu items by restaurant id
MenuRouter.get("/:restaurantId",verifyToken,getRestaurantMenu)

export default MenuRouter;