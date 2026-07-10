import Navbar from '../Navbar'
import Cookies from 'js-cookie'
import {useNavigate} from 'react-router-dom'
import {useState,useEffect} from 'react'
import { IoLocationOutline } from "react-icons/io5";
import { SyncLoader } from "react-spinners";
import {Navigate} from 'react-router-dom';




const Home=()=>{
    const [restaurants,setRestaurants]=useState([])
    const [filteredRestaurants, setFilteredRestaurants] = useState([])
    const [searchQuery, setSearchQuery] = useState("")
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false); 
    const navigate=useNavigate()
    


    const getRestaurants=async ()=>{
        setLoading(true);
        setError(false);
        const token=Cookies.get('jwt_token');

        try{
            const response = await fetch("https://full-stack-project-mu-three.vercel.app/restaurant/allrestaurants",{
                method:"GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                  }
            });
            if (!response.ok) {
                setError(true);
                setLoading(false);
                return;
            }
            const data = await response.json();
            setRestaurants(data.restaurants || []);
            setLoading(false);
        } catch(error){
            setError(true);
            setLoading(false);
            console.log("Error fetching restaurants",error)
        }
    }

    useEffect(()=>{
        getRestaurants()
    },[]);

    useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredRestaurants(restaurants)
    } else {
      const filtered = restaurants.filter((item) =>
        item.restaurant_name.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setFilteredRestaurants(filtered)
    }
  }, [searchQuery, restaurants])

  









    return(
        <div>
            <Navbar searchQuery={searchQuery} setSearchQuery={setSearchQuery}/>
            {error ? (
                <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
                    <img src="https://res.cloudinary.com/dntolkoob/image/upload/w_1000,ar_1:1,c_fill,g_auto,e_art:hokusai/v1758892781/trio_failure_view_dba5rk.jpg"  className="w-[250px] sm:w-[300px] md:w-[400px] h-auto outline-none" />
                    <p className="text-[#666666] text-lg sm:text-xl mt-4">Failed to load restaurants. Please try again later.</p>
                </div>
            ) : loading ? (
                <div className="text-center flex flex-col items-center justify-center min-h-[90vh] px-4">
                    <SyncLoader color="#660029" size={15} />
                    
                </div>
            ) : (
                <div className="flex flex-col p-5 sm:p-5">
                    <p className="text-lg sm:text-xl text-[#737373] mt-2">RESTAURANTS DELIVERING TO YOU</p>
                    <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-2 mt-4">
                        {filteredRestaurants.map((eachItem)=>(
                        <div key={eachItem.id} className="bg-[#ffffff] rounded-lg shadow-lg p-2  hover:shadow-xl transition-shadow duration-300 p-4 cursor-pointer sm:p-4"
                            onClick={() => navigate(`/restaurant-menu/${eachItem.id}`)}>
                            <img src={eachItem.profile_photo} alt={eachItem.name} className="h-40 sm:h-48 w-full object-cover object-center rounded-md mb-3" />
                            <h2 className="text-lg sm:text-xl md:text-[22px] text-[#ff1a75] font-bold">{eachItem.restaurant_name}</h2>
                            <div className="flex items-center gap-1 mt-2">
                                <IoLocationOutline className="text-base sm:text-lg md:text-xl" />
                                <p className="text-sm truncate text-[#4d4d4d]">{eachItem.location}</p>
                            </div>
                        </div>
                    ))}
                    </div>

                    {filteredRestaurants.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-base sm:text-lg">No restaurants available in your area</p>
                    </div>)}
                </div>
            )}
        </div>
    )

}

export default Home