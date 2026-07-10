import {useState,useEffect} from 'react';
import Cookies from 'js-cookie';
import {useParams} from 'react-router-dom';
import { HiMiniPlusSmall } from "react-icons/hi2";
import { BsPlus } from "react-icons/bs";
import { HiMinusSm } from "react-icons/hi";
import Navbar from '../Navbar';
import { RxCross2 } from "react-icons/rx";
import { SyncLoader } from "react-spinners";



const RestaurantMenu=()=>{

    const [menuItems,setMenuItems]=useState([]);
    const [isPopupOpen,setIsPopupOpen]=useState(false);
    const [selectedItem,setSelectedItem]=useState(null);
    const [optionType, setOptionType] = useState("single");
    const [cookingRequest,setCookingRequest]=useState("");
    const [quantity,setQuantity]=useState(1);
    const [totalAmount,setTotalAmount]=useState(0);
    const [isLoading,setIsLoading]=useState(true);
    const [isError,setIsError]=useState(false);
    const [filteredItems, setFilteredItems] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const {restaurantId}=useParams();

    

    

    // Option multipliers
    const optionMultipliers = {
      single: 1,
      double: 1.5,
      full: 2,
    };

    const getRestaurantMenu = async () => {
      try {
        setIsLoading(true);
        setIsError(false); 
        const jwt_token = Cookies.get("jwt_token");

        const response = await fetch(`https://full-stack-project-mu-three.vercel.app/menu/${restaurantId}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${jwt_token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = await response.json();
        console.log("Menu API Response:", data);

        if (response.ok) {
          setMenuItems(data.menuItems || []); // ✅ assuming your backend returns { menuItems: [...] }
          setIsLoading(false); 
        } else {
          console.error("Error fetching menu:", data.error);
          setIsError(true);
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Network error:", error);
        setIsError(true);
        setIsLoading(false);
      }
    };




    const handleOptionChange=(e)=>{
      setOptionType(e.target.value);
    }

    const handleQuantityChange=(type)=>{
      if (type==="increase"){
        setQuantity((prevState)=>prevState+1);
      } else if (type==="decrease" && quantity>1){
        setQuantity((prevState)=>prevState-1);
      }
    }

    const addToCart= async ()=>{
      if (!selectedItem) return;
      const price= selectedItem.price * optionMultipliers[optionType]*quantity;

      const payload={
        item_id:selectedItem.id,
        option_type:optionType,
        quantity,
        notes:cookingRequest,
        total_price:price,

      }

      try{
        const jwt_token=Cookies.get("jwt_token");
        const response = await fetch("https://full-stack-project-mu-three.vercel.app/cart/add",{
          method:"POST",
          headers:{
            Authorization: `Bearer ${jwt_token}`,
            "Content-Type":"application/json",
          },
          body:JSON.stringify(payload)
        });
        const data = await response.json();
        if (response.ok){
          console.log("Item added to cart",data);
      
          setIsPopupOpen(false);
          alert("Item added to cart successfully!")
          setQuantity(1);
          setCookingRequest("")
        }else{
          console.error("Error adding to cart",data.error);
        }



      } catch(error){
        console.error("Error adding item",error)
      }



    }


     // Recalculate price when option or quantity changes
  useEffect(() => {
    if (selectedItem) {
      const price =
        selectedItem.price * optionMultipliers[optionType] * quantity;
      setTotalAmount(price);
    }
  }, [selectedItem, optionType, quantity]);




    useEffect(() => {

      if (restaurantId) {
        getRestaurantMenu();
      }
    }, [restaurantId]);



    // 🔍 Search filtering logic for menu items
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredItems(menuItems)
    } else {
      const filtered = menuItems.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setFilteredItems(filtered)
    }
  }, [searchQuery, menuItems])

    return (
        <div>
            <Navbar searchQuery={searchQuery} setSearchQuery={setSearchQuery}/>
            <div className="p-4 sm:p-5">
            <h2 className="text-[#595959] text-[22px] sm:text-[26px] ml-3 mb-4">Recommended For You</h2>
            {isLoading ? (
              <div className="text-center flex flex-col items-center justify-center min-h-[80vh] px-4">
                    <SyncLoader color="#660029" size={15} />
                    
                </div>
            ):isError ? (
              <div className="flex flex-col items-center justify-center min-h-[70vh] px-4">
                <img src="https://res.cloudinary.com/dntolkoob/image/upload/w_1000,ar_1:1,c_fill,g_auto,e_art:hokusai/v1758892781/trio_failure_view_dba5rk.jpg"  className="w-[250px] sm:w-[300px] md:w-[400px] h-auto outline-none mb-4" />
                <p className="text-[#666666] text-base sm:text-lg md:text-xl">Failed to load menu items. Please try again later.</p>
              </div>
            ):(
              <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4 p-2" >
                {filteredItems.map((eachItem)=>(
                    <li key={eachItem.id} className="shadow-lg rounded-lg flex flex-col  m-2 p-2 sm:p-3">
                       <img src={eachItem.image_url} alt={eachItem.name} className="h-40 sm:h-48 w-full object-cover object-center rounded-md mb-3"/>
                        <div className="flex flex-row items-start justify-between">
                          <div className="flex-1 mb-2 sm:mb-0 mr-2">
                            <h3 className="text-[#333333] text-[18px] sm:text-[20px] font-semibold">{eachItem.name}</h3>
                            <p className="text-gray-700 text-[14px]">{eachItem.description}</p>
                            <p className="text-[#666666] text-[12px] sm:text-[14px] mt-1">Rs.{eachItem.price}</p>
                          </div>
                            
                          <button className="flex justify-center items-center gap-1 w-[70px] h-[30px] border border-[#ff0066] bg-[#ffe6f0] rounded-lg text-[#ff1a75] font-medium hover:bg-[#ffccd9] mb-2" onClick={() => {setSelectedItem(eachItem); setIsPopupOpen(true);}}>ADD
                          </button>

                        </div>

                    </li>
                ))}
            </ul>
            )}

            {isPopupOpen && selectedItem && (
              <div className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center">
                <div className="bg-white w-[90%] max-w-md rounded-2xl shadow-xl p-6 flex flex-col space-y-4">
                  
                <div className="flex flex-row justify-between items-center">
                  <div>
                    <h2 className="text-[#1a1a1a] text-xl font-semibold">{selectedItem.name}</h2>
                    <p className="text-[#404040] text-sm text-[14px]">Select any 1 option</p>
                  </div>
                  <p className="cursor-pointer" onClick={() => setIsPopupOpen(false)}><RxCross2 /></p>
                </div>

                <div className="space-y-2 mt-3">
                    <div className="flex flex-row justify-between items-center">
                      <label htmlFor="option1">Single</label>
                      <input type="radio" id="option1" name="options" value="single" checked={optionType === "single"} onChange={handleOptionChange}/>
                    </div>
                    <div className="flex flex-row justify-between items-center">
                      <label htmlFor="option2">Double</label>
                      <input type="radio" id="option2" name="options" value="double" checked={optionType === "double"} onChange={handleOptionChange}/>
                    </div>
                    <div className="flex flex-row justify-between items-center">
                      <label htmlFor="option2">Full</label>
                      <input type="radio" id="option3" name="options" value="full" checked={optionType === "full"} onChange={handleOptionChange}/>
                    </div>
                </div>
                {/* Cooking Request */}
                <textarea placeholder="Any cooking request? (optional)" className="w-full border rounded-lg p-2 text-sm  outline-none" value={cookingRequest}onChange={(e) => setCookingRequest(e.target.value)}/>

                <div className="flex flex-row items-center space-x-3">
                  <div className="flex items-center border border-pink-300 rounded-lg px-3 py-1 bg-pink-50 space-x-2 h-11">
                    <button onClick={()=>handleQuantityChange("decrease")}><HiMinusSm className="text-[#ff1a75] text-lg" /></button>
                    <span className="font-medium">{quantity}</span>
                    <button onClick={()=>handleQuantityChange("increase")}><BsPlus className="text-[#ff1a75] text-lg"/></button>
                  </div>
                  <button onClick={addToCart}  className="w-full h-11 bg-pink-600 text-white py-2 rounded-lg font-semibold">Add item ₹{totalAmount}</button>
                </div>
                
                

                
                </div>
              </div>
            )}

            

        </div>
        </div>
    )

    
  


    

    

}

export default RestaurantMenu;