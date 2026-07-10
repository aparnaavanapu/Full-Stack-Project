import "dotenv/config";
import express from "express";
import cors from "cors";
import RestaurantRouter from "./routes/restaurant.routes.js";
import AuthRouter from "./routes/auth.routes.js";
import MenuRouter from "./routes/menu.routes.js";
import CartRouter from "./routes/cart.routes.js";
import UserRouter from "./routes/user.routes.js";
import OrderRouter from "./routes/order.routes.js";


const app = express();

app.use(express.json());
app.use(cors()); 

app.use("/uploads", express.static("uploads"));
app.use("/api/auth",AuthRouter)
app.use("/restaurant", RestaurantRouter);
app.use("/menu",MenuRouter);
app.use("/cart",CartRouter);
app.use("/user",UserRouter);
app.use("/order",OrderRouter);




app.listen(5005, () => {
    console.log("🚀 Server running at http://localhost:5005/");
});