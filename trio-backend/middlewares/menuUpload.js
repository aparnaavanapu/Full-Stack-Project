import multer from 'multer';
import {menuStorage} from './menuImageStorage.js';

const menuUpload =multer({storage:menuStorage});


export default menuUpload;