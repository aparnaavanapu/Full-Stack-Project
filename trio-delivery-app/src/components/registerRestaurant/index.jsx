import {useState,useEffect} from 'react';
import Cookies from 'js-cookie';
import {useNavigate} from 'react-router-dom'


const RegisterRestaurant=()=>{

    const [restaurantName,setRestaurantName]=useState('')
    const [ownerName,setOwnerName]=useState('')
    const [ownerEmail,setOwnerEmail]=useState('')
    const [ownerNumber,setOwnerNumber]=useState('')
    const [buildingNo,setBuildingNo]=useState('')
    const [floor,setFloor]=useState('')
    const [locality,setLocality]=useState('')
    const [city,setCity]=useState('')
    const [landmark,setlandmark]=useState('')
    const [showRegistrationForm,setShowRegistrationForm]=useState(false)
    const navigate=useNavigate()


    useEffect(()=>{
        const checkRestaurant = async () => {
            const token = Cookies.get("jwt_token"); // or get from Cookies
            console.log("Frontend Token:", token); // ✅ Debugging log
            try {
              const response = await fetch("https://full-stack-project-mu-three.vercel.app/restaurant/details", {
                method: "GET",
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${token}`
                }
              });
              const data = await response.json();
              console.log(data);
              if (data.registered) {
                // Restaurant(s) exist—display details or redirect to "Manage Menu"
                navigate("/manage-menu");
              } else {
                // No restaurant registered—show the registration form
                setShowRegistrationForm(true);
              }
            } catch (error) {
              console.error("Error checking restaurant details:", error);
            }
          };
          checkRestaurant();
          
    },[navigate])

   


    const registerRestaurant=async (event)=>{


        event.preventDefault();
        const url="https://full-stack-project-mu-three.vercel.app/restaurant";
        const userToken=Cookies.get('jwt_token')
        console.log("User Token:", userToken);

        const details={
            name:restaurantName,
            address:`${buildingNo}, ${floor}, ${locality}, ${city}, ${landmark}`,
            phone:ownerNumber
        }

        const options={
            method:"POST",
            headers:{
                "Content-Type":"application/json",
                "Authorization": `Bearer ${userToken}`
            },
            body:JSON.stringify(details)
        }

        try{
            const response=await fetch(url,options);
            const data=await response.json();
            console.log(data.id)
            console.log(data)
            if(response.ok===true){
                //console.log(data.status)
                //console.log(data.message); 
                console.log("Navigating to update-restaurant with id:", data.id);
                localStorage.setItem('restaurantId', data.id);
                navigate(`/update-restaurant/${data.id}`)
            }else{
                console.log(data.error)
            }
        }catch (error) {
            console.error(error);
            
          }
}
   

    const renderAddress=()=>{

        return(
            <div className="flex flex-col bg-white shadow-md rounded-lg space-y-6 p-6 w-full md:w-[90%]">
                <h1 className="text-xl text-[#333333] font-semibold">Restaurant address details</h1>

                <div className="flex flex-wrap md:flex-nowrap gap-6">
                <div className="flex flex-col w-full flex-1">
                    <label htmlFor="shopno" className="text-gray-700 text-md font-medium">Shop no/building no(optional)</label>
                    <input type="text" id="shopno" className="sm:w-full h-10 border rounded-md border-gray-300 px-3 outline-none focus:border-[#99ccff] focus:ring-1 focus:ring-[#99ccff]" onChange={(e)=>setBuildingNo(e.target.value)} value={buildingNo} />
                </div>
                <div className="flex flex-col w-full flex-1">
                    <label htmlFor="floor" className="text-gray-700 text-md font-medium">Floor/tower (optional)</label>
                    <input type="text" id="floor" className="sm:w-full h-10 border border-gray-300 rounded-md px-3 outline-none focus:border-[#99ccff] focus:ring-1 focus:ring-[#99ccff]" onChange={(e)=>setFloor(e.target.value)} value={floor} />
                </div>
                </div>

                <div className="flex flex-wrap md:flex-nowrap gap-6">
                <div className="flex flex-col w-full flex-1">
                    <label htmlFor="area" className="text-gray-700 text-md font-medium">Area/Sector/Locality</label>
                    <input type="text" id="area" className="sm:w-full h-10 border border-gray-300 rounded-md px-3 outline-none focus:border-[#99ccff] focus:ring-1 focus:ring-[#99ccff]" onChange={(e)=>setLocality(e.target.value)} value={locality} />
                </div>
                <div className="flex flex-col w-full flex-1">
                    <label htmlFor="city" className="text-gray-700 text-md font-medium">City</label>
                    <input type="text" id="city" className="sm:w-full h-10 border border-gray-300 rounded-md px-3 outline-none focus:border-[#99ccff] focus:ring-1 focus:ring-[#99ccff]" onChange={(e)=>setCity(e.target.value)} value={city}/>
                </div>
                </div>

                <div className="flex flex-col">
                    <label htmlFor="landmark" className="text-gray-700 text-md font-medium">Add nearby landmark (optional)</label>
                    <input type="text" className="w-full h-10 border border-gray-300 rounded-md px-3 outline-none focus:border-[#99ccff] focus:ring-1 focus:ring-[#99ccff]" id="landmark" onChange={(e)=>setlandmark(e.target.value)} value={landmark} />
                </div>
            </div>
        )


    }

    return(
        <>

{showRegistrationForm && (
            <div className="flex flex-col justify-center items-center p-3 min-h-screen bg-gray-50 w-full">
            <h1 className="text-3xl font-bold text-[#1a1a1a] text-center mb-8">Restaurant Information</h1>
            <div className="flex flex-wrap md:flex-nowrap justify-around gap-6 w-full md:w-[90%]">
            <div className="w-full md:w-[90%] bg-white shadow-md rounded-lg p-6 space-y-6">
                <h1 className="text-[#333333] text-lg font-semibold">Owner Details</h1>
                <div className="flex flex-col">
                    <label htmlFor="restName" className="text-gray-700 text-md font-medium">Restaurant Name</label>
                    <input type="text" placeholder="Name"  id="restName" className="w-full h-10 border border-gray-300 rounded-md px-3 outline-none focus:border-[#99ccff] focus:ring-1 focus:ring-[#99ccff]" onChange={(e)=>setRestaurantName(e.target.value)} value={restaurantName} />
                </div>
                <div className="flex flex-col md:flex-row gap-6 w-full">
                    <div className="flex flex-col w-full flex-1">
                        <label htmlFor="ownerName" className="text-gray-700 text-md font-medium">Full Name</label>
                        <input type="text" placeholder="Your Name"  id="ownerName" className="w-full h-10 border border-gray-300 rounded-md px-3 outline-none focus:border-[#99ccff] focus:ring-1 focus:ring-[#99ccff]" onChange={(e)=>setOwnerName(e.target.value)} value={ownerName} />
                    </div>
                    <div className="flex flex-col w-full flex-1">
                        <label htmlFor="ownerMail" className="text-gray-700 text-md font-medium">Email</label>
                        <input type="email" placeholder="Your Email"  id="ownerMail" className="w-full h-10 border border-gray-300 rounded-md px-3 outline-none focus:border-[#99ccff] focus:ring-1 focus:ring-[#99ccff]" onChange={(e)=>setOwnerEmail(e.target.value)} value={ownerEmail}/>
                    </div>
                </div>
                <div className="flex flex-col">
                    <label htmlFor="ownerNumber" className="text-gray-700 text-md font-medium">Phone</label>
                    <input type="number" placeholder="Phone Number"  id="ownerNumber" className=" w-full h-10 border border-gray-300 rounded-md px-3 outline-none focus:border-[#99ccff] focus:ring-1 focus:ring-[#99ccff]" onChange={(e)=>setOwnerNumber(e.target.value)} value={ownerNumber}/>
                </div>
                
            </div>
            {renderAddress()}
            </div>

            <button type="submit" onClick={ registerRestaurant} className="text-white bg-[#3399ff] p-1 w-[200px] h-[50px] rounded-lg  mb-3 md:mr-20 mt-10 transition-all hover:bg-[#2288dd] focus:ring-2 focus:ring-[#99ccff] self-center md:self-end">Register</button>
        </div>
        )}
        
        </>
        

    )

}

export default RegisterRestaurant