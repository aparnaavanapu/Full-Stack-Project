import mysql from "mysql2";


const db=mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"aparna2306",
    database:"ecommerce"
});

db.connect(err=>{
    if(err){
        console.log("Mysql connection Error:",err.message);
        process.exit(1);
    }
    console.log("MySql Connected.....");
});

export default db;