import db from "../db/connectDb.js";
import { cloudinary } from "../middlewares/menuImageStorage.js"; // or correct path


export const addMenuItem = async (req,res)=>{

    const {name,description,price,availability,category}= req.body;
    const userId = req.user.user_id;
    const image_url = req.file.path; // already uploaded by multer-storage-cloudinary
    const cloudinary_id = req.file.filename;
      

    db.query("SELECT id FROM restaurants WHERE user_id = ?", [userId], (err, result) => {
        if (err) return res.status(500).json({ error: "DB error" });
      
        if (!result.length) return res.status(403).json({ error: "Restaurant not found" });
      
        const restaurant_id = result[0].id;

        const query =`INSERT INTO restaurant_menu_items (restaurant_id,name,image_url,price,description,cuisine_type,availability,cloudinary_id) VALUES (?,?,?,?,?,?,?,?)`;
        db.query(query,[restaurant_id,name,image_url,price,description,category,availability,cloudinary_id],(err,results)=>{
        if(err){
            console.error("Database error:",err)
            return res.status(500).json({error:"Database error"})
        }
        return res.status(201).json({message:"Menu item added successfully",
            item_id: results.insertId   // 👈 use MySQL auto-generated id
        })
       });
      

      });

    


}


export const getMenuItems =(req,res)=>{
    const userId =req.user.user_id;
    console.log(userId)

    const query = `SELECT rmi.* FROM restaurant_menu_items rmi JOIN restaurants r ON rmi.restaurant_id=r.id  WHERE r.user_id = ?`;
    db.query(query, [userId],(err,results)=>{
        if(err){
            console.error("Database error:",err)
            return res.status(500).json({error:"Database error"})
        }
        if (results.length === 0) {
            return res.status(200).json({ message: "No menu items found", menuItems: [] });
        }
        return res.status(200).json({
            message: "Menu items retieved successfully",
            menuItems: results
        })
    })
}


export const updateMenuItem = async (req, res) =>{

    const { name,price,description,image_url: existingImageUrl} =req.body;
    const itemId = req.params.id;
    
    try{
    // Step 1: Get the current item details from DB
    const [rows] = await db.promise().query(
        "SELECT image_url, cloudinary_id FROM restaurant_menu_items WHERE id = ?",
        [itemId]
      );

    const currentItem = rows[0];
    let imageUrl = currentItem.image_url;
    let cloudinaryId = currentItem.cloudinary_id;

    // If a new image is uploaded, delete old one and upload new one
    if (req.file) {
        if (cloudinaryId) {
            await cloudinary.uploader.destroy(cloudinaryId);
          }
    
        // Use already uploaded image details
        imageUrl = req.file.path;
        cloudinaryId = req.file.filename;
    }

    const query =`UPDATE restaurant_menu_items SET name=?,price=?,description=?,image_url=?,cloudinary_id=? WHERE id=?`;
    db.query(query,[name,price,description,imageUrl,cloudinaryId,itemId],(err,results)=>{
        if(err){
            console.error("Database error:",err)
            return res.status(500).json({error:"Database error"})
        }else{
            return res.status(200).json({message:"Menu item updated successfully"})
        }
    })
  }catch (error) {
    console.error("Error updating menu item:", error);
    res.status(500).json({ error: "Failed to update menu item" });
  }


}


export const deleteMenuItem =async (req,res) =>{

        const itemId =req.params.id;
        const query= `SELECT * FROM restaurant_menu_items WHERE id=?`;
        db.query(query,[itemId],(err,results)=>{
            if(err){
                console.error("Database error:",err)
                return res.status(500).json({error:"Database error"})
            }
            if(results.length===0){
                return res.status(404).json({error:"Menu item not found"})

            }
            const cloudinaryId =results[0].cloudinary_id;
            if(cloudinaryId){
                cloudinary.uploader.destroy(cloudinaryId,(err,results)=>{
                    if (err){
                        console.error("Cloudinary error:",err)
                        return res.status(500).json({error:"Failed to delete image from cloudinary"})
                    }
                })
            }
            const deleteQuery =`DELETE FROM restaurant_menu_items WHERE id=?`;
            db.query(deleteQuery,[itemId],(err,results)=>{
                if(err){
                    console.error("Database error:",err)
                    return res.status(500).json({error:"Database error"})
                }
                else{
                    return res.status(200).json({message:"Menu item deleted successfully"})
                }
            })
            
        })
    

}


export const updateMenuAvailability =async (req,res)=>{
    const {availability} =req.body;
    const itemId =req.params.id;
    const query = `UPDATE restaurant_menu_items SET availability=? WHERE id=?`;
    db.query(query,[availability,itemId],(err,results)=>{
        if(err){
            console.error("Database error:",err)
            return res.status(500).json({error:"Database error"})
        }
        return res.status(200).json({message:"Availability updated successfully"})
    })
}

//For all type of customers
export const getRestaurantMenu=(req,res)=>{

    const {restaurantId}=req.params;
    const query=`SELECT * FROM restaurant_menu_items WHERE restaurant_id=?`;
    db.query(query,[restaurantId],(err,results)=>{
        if (err){
            console.log("Database error:",err);
            return res.status(500).json({error:"Database error"});
        }
        if (results.length===0){
            return res.status(200).json({message:"No menu items found",menuItems:[]})
        }
        return res.status(200).json({
            message:"Menu items retrieved successfully",
            menuItems:results
        });
    });
};
