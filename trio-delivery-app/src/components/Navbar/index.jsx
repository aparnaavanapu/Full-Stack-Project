import {Link} from "react-router-dom"
import { TfiShoppingCart } from "react-icons/tfi";
import { CgProfile } from "react-icons/cg";
import { CiSearch } from "react-icons/ci";
import { GiHamburgerMenu } from "react-icons/gi";
import {useState} from "react";
import { PiSignOutLight } from "react-icons/pi";
import Cookies from 'js-cookie';
import {useNavigate} from 'react-router-dom';




const Navbar=({ searchQuery, setSearchQuery })=>{
    const [isPopupOpen,setIsPopupOpen] = useState(false);
    const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
    const navigate = useNavigate();

    const togglePopup = () =>{
        setIsPopupOpen(!isPopupOpen);
    }

    const openLogoutModal = () => {
    setIsLogoutConfirmOpen(true);
    setIsPopupOpen(false);
  };

  const closeLogoutModal = () => setIsLogoutConfirmOpen(false);
  const logout=()=>{
          Cookies.remove('jwt_token')
          navigate('/login')
  
  
      }
    

 
   
    return(
        <nav className="p-4 shadow-md h-[10vh] flex items-center">
            <div className="container mx-auto flex items-center justify-between md:gap-2 lg:gap-6">
                <Link to="/"><img src="https://res.cloudinary.com/dntolkoob/image/upload/v1749016240/DeliveryLogo_e7vvuf.jpg" alt="logo" className="h-14 w-14 outline-none"/></Link>
                <div className="flex items-center gap-8">
                    <div className="hidden md:flex items-center bg-transparent border rounded-md border-none p-1 w-[24rem] lg:w-[30rem] ml-auto mr-1 justify-between hover:bg-[#f2f2f2] rounded-x ">
                        <input type="search" placeholder="Search for restaurants or a dish" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className=" w-full h-10 px-3 outline-none bg-transparent" />
                        <CiSearch className="w-6 h-6 text-[#808080] mr-3 cursor-pointer"  />
                    
                    </div>
                    <Link to="/register-restaurant" className="hidden md:block text-[#000000] text-lg font-semibold hover:bg-[#f2f2f2]  py-2 rounded-full transition duration-200 p-2">Add restaurant</Link>
                    <Link to="/cart" className="hidden md:block"><TfiShoppingCart className="w-12 h-12 text-[#000000] hover:bg-[#f2f2f2] rounded-full  p-3"/></Link>
                    <CgProfile className="relative hidden sm:block md:w-9 h-9 hover:text-gray-400 transition" onClick={togglePopup} />
                    
                </div>
            </div>
            <button className="md:hidden text-2xl focus:outline-none" onClick={togglePopup}><GiHamburgerMenu /></button>
            {isPopupOpen && (
                <div className="bg-white absolute top-[10vh] right-5  w-[200px] shadow-lg p-6 flex flex-col space-y-4 mr-4 md:mr-12">
                    <Link to="/manage-menu" className="hover:bg-gray-100 px-2 py-1 rounded">Manage Menu</Link>
                    <Link to="/register-restaurant" className="hover:bg-gray-100 px-2 py-1 rounded">Become a seller</Link>
                    <Link to="/cart" className="hover:bg-gray-100 px-2 py-1 rounded">Go to Cart</Link>
                    <Link className="hover:bg-gray-100 px-2 py-1 rounded">Your Orders</Link>
                    <Link className="hover:bg-gray-100 px-2 py-1 rounded">Your Collections</Link>
                    <button className="w-full text-left px-4 py-2 text-pink-600 hover:bg-gray-100 flex items-center gap-1" onClick={openLogoutModal}>
                        <PiSignOutLight/> Logout
                    </button>
                    
                </div>
            )}
            {isLogoutConfirmOpen  && (
                            <div className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center">
                                <div className="bg-white p-6 rounded-lg shadow-lg text-center">
                                    <p className="text-lg font-semibold text-[#212121]">Are you sure you want to logout?</p>
                                    <div className="flex justify-center mt-4 space-x-4">
                                        <button className="px-4 py-2 bg-gray-300 text-black rounded-md" onClick={closeLogoutModal}>Cancel
                                        </button>
                                        <button className="px-4 py-2 bg-pink-600 text-white rounded-md" onClick={logout}>Confirm</button>
                                    </div>
                                </div>
                            </div>
                        )}
        </nav>
    )

}

export default Navbar