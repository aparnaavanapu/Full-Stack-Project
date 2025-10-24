import db from "../db/connectDb.js";

export const registerRestaurant = async (request, response) => {
    //console.log("Received Request Body:", request.body);

    const { name, address, phone } = request.body;

    if (!request.user || !request.user.user_id) {
        return response.status(401).json({ error: "Unauthorized: User ID missing" });
    }

    const user_id = request.user.user_id;

    if (!name || !address || !phone) {
        return response.status(400).json({ error: "Please fill all the fields" });
    }

    const registerQuery = "INSERT INTO restaurants(user_id, name, address, phone) VALUES (?,?,?,?)";
    
    db.query(registerQuery, [user_id, name, address, phone], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return response.status(500).json({ error: "Database error" });
        }
        const restaurantId = results.insertId;
        return response.status(201).json({ message: "Restaurant added successfully" ,id:restaurantId});
    });
};

export const getRestaurantDetails = (req, res) => {
    // Assume verifyToken middleware sets req.user.user_id
    const user_id = req.user.user_id; 

    const query = "SELECT * FROM restaurants WHERE user_id = ?";
    db.query(query, [user_id], (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database error" });
        }
        // If the user has one or more restaurants, return them; otherwise, indicate none exist
        if (results.length > 0) {
            return res.status(200).json({ registered: true, restaurants: results });
        } else {
            return res.status(200).json({ registered: false });
        }
    });
};


export const getRestaurants=(req,res)=>{
    const query=`SELECT r.id ,r.name AS restaurant_name, r.address AS location,rp.profile_photo
    FROM restaurants r LEFT JOIN restaurant_profiles rp ON r.id=rp.restaurant_id`;
    db.query(query,(err,results)=>{
        if (err){
            console.error("Database error",err)
            return res.status(500).json({error:"Database error"})
        }

        return res.status(200).json({restaurants:results})
        
    });
}

