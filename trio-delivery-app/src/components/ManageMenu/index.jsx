import { BiSolidImageAdd } from "react-icons/bi";
import { GoArrowLeft } from "react-icons/go";
import { FaArrowUpFromBracket } from "react-icons/fa6";
import { LiaEdit } from "react-icons/lia";
import { RiDeleteBinLine } from "react-icons/ri";
import { PiToggleLeftFill } from "react-icons/pi";
import { FaToggleOn } from "react-icons/fa";
import { RxCross2 } from "react-icons/rx";
import {useState,useEffect} from 'react';
import Cookies from 'js-cookie'
import { ClipLoader } from 'react-spinners';
import {useNavigate} from 'react-router-dom';
import { Link } from "react-router-dom";

const ManageMenu=()=>{

    const [image,setImage]=useState(null)
    const [name,setName]=useState('')
    const [price,setPrice]=useState('')
    const [description,setDescription]=useState('')
    const [availability,setAvailability]=useState('yes')
    const [category,setCategory]=useState('')
    const [preview,setPreview]=useState(null)
    const [menuItems,setMenuItems]=useState([])
    const [isLoading, setIsLoading] = useState(true);
    const [isPopupOpen,setIsPopupOpen]=useState(false)
    const [selectedItem,setSelectedItem]=useState(null)

    const [editName, setEditName] = useState('');
    const [editPrice, setEditPrice] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [editImage, setEditImage] = useState(null);
    const [editPreview, setEditPreview] = useState(null);
    const [removeImage, setRemoveImage] = useState(false); 

    const navigate=useNavigate();

    const restaurantId = localStorage.getItem('restaurantId');



    const fetchMenuItems =async () =>{

        setIsLoading(true);
        const token = Cookies.get("jwt_token");
        try{
            const response= await fetch("https://full-stack-project-mu-three.vercel.app/menu/get-items",{
                method:"GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                  }
            })
            const data = await response.json();
            if(response.ok){
                setMenuItems(data.menuItems)
                setIsLoading(false);
            }else{
                console.error("Failed to fetch menu items:",data);
                
            }
        }catch(error){
            console.error("Error fetching menu items:",error)
        }
    }


    useEffect(()=>{

        
        fetchMenuItems();
    },[])


    const handleImageUpload = (e, isEdit = false) => {
        console.log("Uploading image", e.target.files);
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
            if (isEdit) {
              setEditImage(file);
              setEditPreview(reader.result);
            } else {
              setImage(file);
              setPreview(reader.result);
            }
          };
          reader.readAsDataURL(file);
        }
      };
      

    const onClickEdit=(eachItem)=>{
        setSelectedItem(eachItem);
        setIsPopupOpen(true);
        setEditName(eachItem.name || '');
        setEditPrice(eachItem.price || '');
        setEditDescription(eachItem.description || '');
        setEditImage(null);
        setEditPreview(null);
        setRemoveImage(false);

    }

    const onDeleteItem= async (eachItem)=>{
        const userToken = Cookies.get("jwt_token")
        try{
            const res = await fetch(`https://full-stack-project-mu-three.vercel.app/menu/delete-item/${eachItem.id}`,{
                method:'DELETE',
                headers:{
                    Authorization:`Bearer ${userToken}`
                }
            })
            const data=await res.json();
            if(res.ok){
                alert("Menu item deleted successfully");
                fetchMenuItems();
            }
            else{
                console.error("Failed to delete menu item:",data)
                alert("Failed to delete menu item")
            }
        }catch(error){
            console.error("Error deleting menu item:",error)
            
        }

    }

    const toggleAvailability= async (itemId,currentStatus)=>{
        const newStatus = currentStatus === 'yes'?'no':'yes';
        const userToken =Cookies.get("jwt_token");
        const res=await fetch(`https://full-stack-project-mu-three.vercel.app/menu/update-availability/${itemId}`,{
            method:'PUT',
            headers:{
                'content-type':'application/json',
                Authorization:`Bearer ${userToken}`
            },
            body:JSON.stringify({availability:newStatus})
        });
        if (res.ok){
            await fetchMenuItems();
        }else{
            alert("Failed to update availability");
        }

    }

    const onClickBack=()=>{
        navigate('/');
    }

    const onClickClosePopup=()=>{
        setIsPopupOpen(false)

    }

    const saveChanges =async (e)=>{
        e.preventDefault();
    
        const formData = new FormData();
        formData.append('name',editName);
        formData.append('price', parseFloat(editPrice).toFixed(2));
        formData.append('description',editDescription);
        if (editImage) {
            formData.append("image_url", editImage); // new image
          } else {
            formData.append("image_url", selectedItem.image_url); // keep existing
          }
    

        const userToken = Cookies.get("jwt_token");

        try {
            const res =await fetch(`https://full-stack-project-mu-three.vercel.app/menu/update-item/${selectedItem.id}`,{
                method:'PUT',
                headers:{
                    Authorization: `Bearer ${userToken}`,
                },
                body:formData,
            });

            const data = await res.json();
            if (res.ok){
                alert("Menu item updated successfully");
                setIsPopupOpen(false);
                setSelectedItem(null);
                fetchMenuItems();
                
            }
            else{
                alert("Failed to update menu item",data.message)
            }
        }
        catch(error){
            console.error("Error updating:",error);
            alert("Server error")
        }


    }

    const onSubmitMenuItem=async (e)=>{
        e.preventDefault();
        if(!name || !price || !description || !category ||!image){
            alert("Please fill all the fields and upload an image");
            return;
        }

        const formData= new FormData();
        formData.append('name',name);
        formData.append('price',price);
        formData.append('description',description);
        formData.append('availability',availability);
        formData.append('category',category);
        formData.append('image_url',image);


        const userToken = Cookies.get("jwt_token");

        try {
            const res =await fetch('https://full-stack-project-mu-three.vercel.app/menu/add-item',{
                headers: {
                    Authorization: `Bearer ${userToken}`, // ✅ don't set 'Content-Type' manually for FormData
                  },
                method:'POST',
                body:formData,

            });

            const data =await res.json();

            if (res.ok){
                alert("Menu item added successfully");
                //Reset from fields
                setName('');
                setPrice('');
                setDescription('');
                setAvailability('yes');
                setCategory('');
                setImage(null);
                setPreview(null);
            }else{
                console.log(data);
                alert("Something went wrong")
            }
        }
        catch (error){
            console.error("Error uploading:", error);
            alert("Server error");
        }
        fetchMenuItems();

    }


   

    return (
        <div className="flex flex-col items-center space-y-8 p-6 bg-gray-50 min-h-screen">
            <div className="flex flex-row justify-between items-center w-full">
                <div className="flex items-center space-x-2 cursor-pointer hover:text-blue-600 transition border border-[#66b3ff] rounded-md px-2 py-1">
                    <GoArrowLeft/>
                    <button onClick={onClickBack}>Back to home</button>
               </div>
               <Link to={`/update-restaurant/${restaurantId}`} className="inline-block bg-blue-600 text-white px-2 py-1 rounded-md hover:bg-blue-700 transition ">
               Update Restaurant</Link>
            </div>
            
            <h1 className="text-3xl font-bold text-[#000000]">Add Your Delicious Dishes</h1>

        <div className="rounded-lg shadow-lg p-6 sm:w-full w-full max-w-3xl  mb-3 space-y-6">
            <div className="flex flex-col md:flex-row md:space-x-6 space-y-4 md:space-y-0">
                <div className="flex-1">
                    <label htmlFor="itemName" className="sm:text-md md:text-xl text-[#333333] font-semibold mb-1">Item name</label>
                    <input type="text" id="itemName" placeholder="e.g.,Spicy Paneer Tikka" className="w-full px-4 border py-2 rounded-md border-[#d9d9d9] h-10 px-3 outline-none" value={name} onChange={(e)=>setName(e.target.value)} />
                </div>
               <div className="flex-1">
                    <label htmlFor="itemPrice" className="sm:text-md md:text-xl text-[#333333] font-semibold mb-1">Price (e.g.250)</label>
                    <input type="number" id="itemPrice" placeholder="0.00" className="w-full px-4 border py-2 rounded-md border-[#d9d9d9] h-10 px-3 outline-none" value={price} onChange={(e)=>setPrice(e.target.value) } />
                </div>
            </div>
            <div className="flex flex-col">
                <label htmlFor="itemDescription" className="sm:text-md md:text-xl text-[#333333] font-semibold">Description</label>
                <input type="textarea" id="itemDescription" placeholder="Describe your dish..." className="w-full px-4 border py-2 rounded-md border-[#d9d9d9] outline-none" rows={3} value={description} onChange={(e)=>setDescription(e.target.value)} />
            </div>

            <div className="flex flex-col md:flex-row md:space-x-6 space-y-4 md:space-y-0">
                <div className="flex-1">
                    <label htmlFor="itemType" className="sm:text-md md:text-xl text-[#333333] font-semibold mb-1">Category</label>
                    <input type="text" id="itemType" placeholder="e.g., North Indian" className="w-full px-4 border py-2 rounded-md border-[#d9d9d9] outline-none" value={category} onChange={(e)=>setCategory(e.target.value)} />
                </div>
                <div className="flex-1">
                    <label htmlFor="itemAvailability" className="block text-lg font-semibold text-[#333333] mb-2">Is item Available ?</label>
                    <div className="flex items-center space-x-6">
                        <label className="flex items-center">
                        <input type="radio" name="availability" className="mr-2" value="yes" onChange={(e)=>setAvailability(e.target.value)} />Yes</label>
                        <label className="flex items-center">
                        <input type="radio" name="availability" className="mr-2" value="no" onChange={(e)=>setAvailability(e.target.value)} />No</label>
                    </div>
                </div>

            </div>

            <div className="relative overflow-hidden w-full h-[100px] border border-dashed border-[#3399ff] rounded-md flex flex-col justify-center items-center mt-4 cursor-pointer" onClick={() => document.getElementById("fileInput").click()}>
                <input type="file" id="fileInput" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e)} />
                {!preview ? (
                    <div className="text-center text-[#3399ff]">
                        <FaArrowUpFromBracket className="text-3xl mx-auto mt-3" />
                        <p className="text-md font-semibold mt-2 mb-3">Click to upload an image</p>
                    </div>) : (<><img src={preview} alt="preview" className="h-full w-full object-cover"/>
                    <button className="absolute top-1 right-1 bg-white rounded-full p-1 text-xs" onClick={(e)=>{e.stopPropagation();setImage(null);setPreview(null);}} ><RxCross2 /></button></>)}
            </div>


            <div className="flex justify-end">
                <button className="bg-blue-600 text-white font-medium px-6 py-2 rounded-md hover:bg-blue-700 transition outline-none cursor-pointer" onClick={onSubmitMenuItem}>Add Menu Item</button>
            </div>

            
        </div>

        <div className="flex flex-col w-full min-h-screen">
            {isLoading ? (
                <div className=" flex flex-col justify-center items-center w-full h-full">
                    <ClipLoader color="#4f46e5" loading={true} size={50} />
                </div>
                ) : menuItems.length === 0 ? (
                <p className="text-3xl font-bold text-[#000000] mb-3">No items available</p>) : (
                <div className="w-full ">
                    <h2 className="text-3xl font-bold text-[#000000] mb-3">Current Menu Items</h2>
                    <div className="w-full flex flex-wrap gap-4 p-4">
                        {menuItems.map((eachItem) => {
                            return (
                                <div key={eachItem.id} className="sm:w-[100%] md:w-[30%] shadow-lg rounded-lg flex flex-col p-4">
                                    <img src={eachItem.image_url} alt={eachItem.name} className="w-full h-50 rounded-md object-cover m-0 p-0" />
                                    <div className="flex flex-row justify-between items-center pt-2">
                                        <p className="text-xl font-semibold text-[#333333]">{eachItem.name}</p>
                                        <p className="text-[#ff1a75] text-xl font-semibold">Rs.{eachItem.price}</p>
                                    </div>
                                    <p>{eachItem.cuisine_type}</p>
                                    <p className="text-gray-700">{eachItem.description}</p>
                                 <div className="flex flex-row items-center justify-between mt-2">
                                    {eachItem.availability==='yes' ? <div className="flex flex-row items-center space-x-2"><FaToggleOn className="text-[#00b359] text-3xl cursor-pointer" onClick={()=>toggleAvailability(eachItem.id,'yes')} /><p className="text-gray-700">Available</p></div> : <div className="flex flex-row items-center space-x-2"><PiToggleLeftFill  className="text-[#bfbfbf] text-3xl cursor-pointer" onClick={()=>toggleAvailability(eachItem.id,'no')} /><p className="text-gray-700">Unavailable</p></div>}
                                    <div className="flex flex-row items-center space-x-2">
                                        <button type="button" className="text-[#ff1a75] text-lg border border-[#ff99c2] rounded-sm p-1.5 cursor-pointer" onClick={()=>onClickEdit(eachItem)}><LiaEdit/></button>
                                        <button type="button" className="text-[#ff1a75] text-lg border border-[#ff99c2] rounded-sm p-1.5 cursor-pointer" onClick={()=>onDeleteItem(eachItem)}><RiDeleteBinLine /></button>
                                    </div>
                                 </div>
                                </div>);})}
                    </div>
                    
                </div>)
            }
        </div>

        {isPopupOpen && selectedItem && (
            <div className="fixed top-0 left-0 w-full h-full bg-opacity-40 backdrop-blur-sm flex flex-col justify-center items-center z-50">
                <h3 className="text-3xl font-bold text-[#ff1a75] mb-3">Edit Menu Item</h3>
                <div className="bg-white p-6 rounded-lg w-[90%] md:w-[40%] shadow-lg">
                        <div className=" flex flex-col">
                            <label htmlFor="itemName" className="sm:text-md md:text-xl text-[#333333] font-semibold mb-1">Item name</label>
                            <input type="text" id="itemName" placeholder="e.g.,Spicy Paneer Tikka" className="w-full px-4 border py-2 rounded-md border-[#d9d9d9] h-10 px-3 outline-none mb-2" onChange={(e)=>setEditName(e.target.value)} value={editName}/>
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="itemPrice" className="sm:text-md md:text-xl text-[#333333] font-semibold mb-1">Price (e.g.250)</label>
                            <input type="number" id="itemPrice" placeholder="0.00" className="w-full px-4 border py-2 rounded-md border-[#d9d9d9] h-10 px-3 outline-none mb-2"  onChange={(e)=>setEditPrice(e.target.value)} value={editPrice} />
                        </div>
            
                        <div className="flex flex-col">
                            <label htmlFor="itemDescription" className="sm:text-md md:text-xl text-[#333333] font-semibold">Description</label>
                            <input type="textarea" id="itemDescription" placeholder="Describe your dish..." className="w-full px-4 border py-2 rounded-md border-[#d9d9d9] outline-none mb-2" rows={3} onChange={(e)=>setEditDescription(e.target.value)} value={editDescription} />
                        </div>

                    <div className="relative overflow-hidden w-full h-[100px] border border-dashed border-[#3399ff] rounded-md flex flex-col justify-center items-center mt-4 cursor-pointer" onClick={() => document.getElementById("editFileInput").click()}>
                        <input type="file" id="editFileInput" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e,true)} />
                        { selectedItem?.image_url && !removeImage ?(
                            <div className="relative w-full h-full">
                                <img src={selectedItem.image_url} alt="preview" className="h-full w-full object-cover" />
                                <button className="absolute top-1 right-1 bg-white rounded-full p-1 text-xs cursor-pointer" onClick={(e)=>{e.stopPropagation();setRemoveImage(true);}} ><RxCross2 /></button>
                            </div>

                         ):!editPreview? (
                            <div className="text-center text-[#3399ff]">
                            <FaArrowUpFromBracket className="text-3xl mx-auto mt-3" />
                            <p className="text-md font-semibold mt-2 mb-3">Click to upload an image</p>
                            </div>) : (<><img src={editPreview} alt="preview" className="h-full w-full object-cover"/>
                            <button className="absolute top-1 right-1 bg-white rounded-full p-1 text-xs cursor-pointer" onClick={(e)=>{e.stopPropagation();setEditImage(null);setEditPreview(null);setRemoveImage(true);}} ><RxCross2 /></button></>)
                        }
                    
                    </div>

                        <div className="flex justify-end mt-2 gap-2">
                            <button className="text-[#ff1a75] border border-[#ff1a75] rounded-md h-10 w-30 cursor-pointer hover:bg-[#f2f2f2]" onClick={onClickClosePopup}>Cancel</button>
                            <button className="bg-[#ff1a75] text-white font-medium px-6 py-2 rounded-md transition outline-none cursor-pointer" onClick={saveChanges}>Save Changes</button>
                        </div>
                </div>

            </div>
        )}


    </div>
    
    )

}

export default ManageMenu;