import db from "../db/connectDb.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";


dotenv.config();

export const signup = async (request, response) => {
    const { name, email, password } = request.body;

    if (!name || !email || !password) {
        return response.status(400).json({ error: "Please fill all the fields" });
    }

    if (password.length < 6) {
        return response.status(400).json({ error: "Password is too short" });
    }

    const checkUserQuery = "SELECT * FROM users WHERE email=?";

    db.query(checkUserQuery, [email], async (err, results) => {
        if (err) {
            console.error("Database error:", err);  
            return response.status(500).json({ error: "Database error" });
        }

        if (results.length > 0) {
            return response.status(400).json({ error: "User already exists" });
        }

        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            const createNewUser = "INSERT INTO users(name, email, password) VALUES (?, ?, ?)";

            db.query(createNewUser, [name, email, hashedPassword], (err, results) => {
                if (err) {
                    console.error("Database insert error:", err);  
                    return response.status(500).json({ error: "Database error" });
                }
                return response.status(201).json({ message: "User created successfully" });
            });
        } catch (error) {
            console.error("Bcrypt error:", error);  
            return response.status(500).json({ error: "Server error" });
        }
    });
};


export const login=async (request,response)=>{
    const {email,password}=request.body;

    if(!email || !password){
        return response.status(400).json({error:"Please fill all the fields"})
    }

    const getUserQuery='SELECT * FROM users WHERE email=?';
    db.query(getUserQuery,[email],async (err,results)=>{
        if(err){
            return response.status(500).json({error:"Database error"});
        }
        if(results.length===0){
            return response.status(400).json({error:"Invalid User"})
        }

        const dbUser=results[0];
        const isPasswordMatched= await bcrypt.compare(password,dbUser.password);

        if(isPasswordMatched===true){

            const payload={email:dbUser.email,user_id:dbUser.id};
            const jwtToken =jwt.sign(payload,process.env.JWT_SECRET, { expiresIn: "1h" });


            return response.status(200).json({ message: "Login successful", jwtToken });
        }
        else {
         // ❌ Wrong password → explicitly return error
         return response.status(401).json({ error: "Invalid password" });
        }
    })


}