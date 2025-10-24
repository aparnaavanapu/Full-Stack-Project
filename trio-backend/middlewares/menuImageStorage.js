import {v2 as cloudinary} from "cloudinary";
import {CloudinaryStorage} from "multer-storage-cloudinary";

const menuStorage =new CloudinaryStorage({
    cloudinary,
    params:{
        folder:"menu_images",
        allowed_formats:["jpg","png","jpeg","webp"],
        public_id: (req, file) => `${Date.now()}-${file.originalname}`
    }
})


export {cloudinary,menuStorage}