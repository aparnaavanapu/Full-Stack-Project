import { registerRestaurant, getRestaurantDetails ,getRestaurants} from "../controllers/restaurant.controller.js";
import { updateRestaurant, getRestaurantById } from "../controllers/updateRestaurant.js"
import express from "express"
import { verifyToken } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/upload.js";


const RestaurantRouter=express.Router()
RestaurantRouter.post("/",verifyToken,registerRestaurant)

// New endpoint to check if the user has registered any restaurants (GET /details)
RestaurantRouter.get("/details", verifyToken, getRestaurantDetails);

//Update Restaurant profile router
RestaurantRouter.get("/update/:id", getRestaurantById); // Fetch restaurant by ID
RestaurantRouter.put("/update/:id", verifyToken, upload.single("profile_photo"), updateRestaurant);

//get all restaurants
RestaurantRouter.get("/allrestaurants",verifyToken,getRestaurants);



export default RestaurantRouter