import db from "../db/connectDb.js";

//Get Address
export const getAddress =(req, res)=>{
    const user_id=req.user.user_id;

    const query =`SELECT * FROM user_addresses WHERE user_id =? LIMIT 1`;
    db.query(query,[user_id],(error,results)=>{
        if (error){
            return res.status(500).json({error:"Database error"})
        }
        if (results.length===0) return res.status(200).json({address:null,phone:null})
        return res.status(200).json({address:results[0]})
    });
};

//save address first time

export const saveAddress =(req,res)=>{
    const user_id = req.user.user_id;
    console.log("Decoded user:", req.user);
    const {address,phone} =req.body;
    if (!address || !phone){
        return res.status(400).json({error:"address and phone number are required"});
    }

    const insertQuery =`INSERT INTO user_addresses (user_id,address,phone) VALUES (?,?,?)`;
    db.query(insertQuery,[user_id,address,phone],(err,results)=>{
        if (err) return res.status(500).json({error:"Error saving address"});
        return res.status(200).json({message:"Address saved successfully"})
    });
}

//update address
export const updateAddress =(req,res)=>{
    const user_id =req.user.user_id;
    const {address,phone} =req.body;
    if (!address || !phone) {
        return res.status(400).json({error:"Address and phone number are required"});
    }
    const updateQuery = `UPDATE user_addresses SET address=?,phone =? WHERE user_id=?`;
    db.query(updateQuery,[address,phone,user_id],(err,results)=>{
        if (err) return res.status(500).json({error:"Error updating address"});
        return res.status(200).json({message:"Address updated successfully"})
        
    })
}
