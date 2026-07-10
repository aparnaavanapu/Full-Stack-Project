import { BiSolidImageAdd } from "react-icons/bi";
import {useState,useEffect} from 'react';
import Cookies from 'js-cookie'

import {useNavigate, useParams} from 'react-router-dom'



const UpdateRestaurantProfile=()=>{

    const { id } = useParams();

    
    const [restaurantImage,setRestaurantImage]=useState('')
    const [cuisines,setCuisines]=useState({})
    const [timings,setTimings]=useState({
        openTime:"",
        closeTime:""
    })
    const [openDays,setOpenDays]=useState({})
    const [isPopupOpen,setIsPopupOpen]=useState(false)
    const navigate=useNavigate()
    

    useEffect(() => {
        const checkDetails = async () => {
            const token = Cookies.get("jwt_token");
            try {
                const response = await fetch("https://full-stack-project-mu-three.vercel.app/restaurant/details", {
                    method: 'GET',
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    }
                });
    
                const data = await response.json();
                console.log("Restaurant details response:", data);
    
                if (data.registered && data.restaurants.length > 0) {
                    const restaurant = data.restaurants[0];
    
                    setRestaurantImage(restaurant.profile_photo || '');
    
                    if (restaurant.cuisines) {
                        setCuisines(JSON.parse(restaurant.cuisines));
                    }
    
                    if (restaurant.delivery_timings) {
                        setTimings(JSON.parse(restaurant.delivery_timings));
                    }
    
                    if (restaurant.open_days) {
                        setOpenDays(JSON.parse(restaurant.open_days));
                    }
                }
    
            } catch (error) {
                console.error("Error checking restaurant details:", error);
            }
        };
        
        checkDetails();

        
    
        
    }, []);
    
    


    const toggleCuisines=(cuisine)=>{
        
        const selected=Object.keys(cuisines)
        const isSelected=selected.includes(cuisine)
        if(isSelected){
            const updated={...cuisines}
            delete updated[cuisine]
            setCuisines(updated)
        }
        else{
            if(selected.length<3){
                setCuisines({...cuisines,[cuisine]:true});
            }
        }


    }

    const toggleOpenDays=(day)=>{

        const selected=Object.keys(openDays)
        const isSelected=selected.includes(day)
        if(isSelected){
            const updated={...openDays}
            delete updated[day]
            setOpenDays(updated)
        }
        else{
            setOpenDays({...openDays,[day]:true})
        }

    }

    const onClickUpdate=()=>{
        setIsPopupOpen(true)

    }

    const onClickConfirm = async () => {
        setIsPopupOpen(false);
      
        const formData = new FormData();
        formData.append("profile_photo", restaurantImage); // image file
        formData.append("cuisines", JSON.stringify(cuisines));
        formData.append("delivery_timings", JSON.stringify(timings));
        formData.append("open_days", JSON.stringify(openDays));
      
        //console.log("Restaurant Image:", restaurantImage);
        //console.log("Cuisines:", cuisines);
        //console.log("Timings:", timings);
        //console.log("Open Days:", openDays);
      
    const url = `https://full-stack-project-mu-three.vercel.app/restaurant/update/${id}`;
        const userToken = Cookies.get("jwt_token");
      
        try {
          const response = await fetch(url, {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${userToken}`, // ✅ don't set 'Content-Type' manually for FormData
            },
            body: formData,
          });
      
          const data = await response.json();
      
          if (response.ok) {
            console.log(data.message); // should log: Profile updated successfully
            navigate("/manage-menu");
          } else {
            console.log(data.error);
          }
        } catch (error) {
          console.error("Error:", error);
        }
      };
      



    const cuisinesList = ["Indian", "Chinese","Tandoori", "South Indian", "Biryani", "Pizza","Cafe", "Desserts", "Juices", "Milk Shakes", "Ice Cream", "Waffle"]
    const openTimings=["9:00 AM","10:00 AM","11:00 AM","12:00 PM","1:00 PM","2:00 PM","3:00 PM","4:00 PM","5:00 PM","6:00 PM","7:00 PM","8:00 PM","10:00 PM"]
    const closingTimings=["0:00 AM","01:00 AM","02:00 AM","03:00 AM","04:00 AM","05:00 AM","06:00 AM","08:00 AM","09:00 AM","10:00 AM","11:00 AM","12:00 PM","1:00 PM","2:00 PM","3:00 PM","4:00 PM","5:00 PM","6:00 PM","7:00 PM","8:00 PM","9:00 PM","10:00 PM","11:00 PM"]
    return(
        <div className="flex flex-col items-center space-y-6 p-6">
            <h1 className="text-[#000000] text-3xl font-bold text-center">Complete Your Restaurant Profile</h1>

            
            <div  className="rounded-md shadow-lg  p-6 sm:w-full md:w-[80%] mb-3">
                <h1 className="sm:text-md md:text-xl text-[#333333] font-semibold">Add restaurant profile image</h1>
                <p className="sm:text-sm text-gray-700 md:text-md">This will be your restaurant's profile picture on Trio - so use your best food shot!</p>
                <div  className="flex justify-center items-center w-full">
                <div className="center sm:w-[50%] md:w-[30%] border border-dashed border-[#3399ff] rounded-md flex flex-col justify-center items-center p-6 mt-4 cursor-pointer" onClick={() => document.getElementById("fileInput").click()}>
                    <BiSolidImageAdd className="text-[#3399ff] text-4xl" />
                    <p className="text-[#3399ff] text-md font-semibold mt-2 text-center">Upload your restaurant profile photo</p>
                    <input type="file" id="fileInput" accept="image/*" className="hidden cursor=pointer" onChange={(e)=>setRestaurantImage(e.target.files[0])}/>
                </div>



                </div>
            </div>

            <div className="rounded-md shadow-md p-6 sm:w-full md:w-[80%] mb-3">
                <h1 className="sm:text-md md:text-xl text-[#333333] font-semibold">Select upto 3 cuisines</h1>
                <p className="sm:text-sm text-gray-700 sm:text-md">Your restaurant will appear in searches for these cuisines</p>
                <div className="flex flex-wrap gap-3 mt-4">
                    {cuisinesList.map((eachItem,index)=>{
                        const isSelected = cuisines[eachItem];
                        const maxReached = Object.keys(cuisines).length >= 3;
                        return(
                        <button key={index} className={`px-4 py-2 w-[45%] h-10 px-3 border   cursor-pointer rounded-md outline-none m-1 font-semibold ${isSelected ?'bg-[#cce0ff] text-[#3385ff] border  border-[#0066ff]':'border border-[#d9d9d9]'} ${!isSelected && maxReached ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} `} disabled={!isSelected && maxReached} onClick={() => toggleCuisines(eachItem)}>{eachItem}</button>
                        )

                    })}
                </div>
            </div>

            <div className="w-full sm:w-full md:w-[80%]  rounded-lg shadow-md p-6 mb-3">
                <h1 className="sm:text-sm md:text-xl text-[#333333] font-semibold">Restaurant Delivery Timings</h1>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
                <select className="w-full sm:w-[50%] p-2 border p-2 rounded-md border-[#d9d9d9] h-10 px-3 m-2 outline-none" value={timings.openTime} onChange={(e)=>setTimings({...timings,openTime:e.target.value})}>
                <option value="" disabled>Open Time</option>
                    {openTimings.map((eachItem,index)=>(
                        <option key={index} value={eachItem}>{eachItem}</option>
                    ))}
                </select>

                <select className="w-full sm:w-[50%] p-2 border p-2 rounded-md border-[#d9d9d9] h-10 px-3 outline-none" value={timings.closeTime} onChange={(e)=>setTimings({...timings,closeTime:e.target.value})}>
                <option value="" disabled>Close Time</option>
                   {closingTimings.map((eachItem,index)=>(
                        <option key={index} value={eachItem}>{eachItem}</option>
                    ))}
                </select>

                </div>
                <h1 className="sm:text-sm md:text-xl text-[#333333] font-semibold m-1 mt-5">Mark open days</h1>
                <p className="text-gray-700 sm:text-sm md:text-md m-1">Don't forgot to uncheck your off-day</p>

                <div className="w-full grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2 mt-4">
                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day, index) => (
                    <div key={index} className="border p-3 rounded-lg border-[#0066ff] flex items-center justify-center gap-2 cursor-pointer">
                        <input type="checkbox" id={day} className="cursor-pointer" value={openDays} onChange={()=>toggleOpenDays(day)}/>
                        <label className="font-semibold cursor-pointer" htmlFor={day}>{day}</label>
                    </div>
                    ))}
                </div>

                <div className="flex justify-end mt-12">
                    <button className="bg-[#0066ff] h-[40px] w-[130px] text-white rounded-md cursor-pointer" onClick={onClickUpdate}>Update</button>
                </div>
            </div>



             {isPopupOpen && (
                            <div className="fixed inset-0 flex items-center justify-center bg-opacity-40 backdrop-blur-sm z-50">
                                <div className="bg-white p-6 rounded-lg shadow-lg text-center">
                                <h2 className="text-xl font-bold mb-4 text-[#333]">Confirm Update</h2>
                                <p className="text-[#555] mb-6">Are you sure you want to update the restaurant profile?</p>
                                    <div className="flex justify-center mt-4 space-x-4">
                                        <button className="px-4 py-2 border border-[#1a75ff] text-black rounded-md cursor-pointer" onClick={() => setIsPopupOpen(false)}>Cancel
                                        </button>
                                        <button className="px-4 py-2 bg-[#1a75ff] text-white rounded-md cursor-pointer" onClick={onClickConfirm}>Confirm</button>
                                    </div>
                                </div>
                            </div>
                        )}

            
        </div>
    )




}

export default UpdateRestaurantProfile