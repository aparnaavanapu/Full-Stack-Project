import {useEffect,useState } from 'react';
import Cookies from "js-cookie";
import { HiOutlinePlusSm } from "react-icons/hi";
import { HiMinusSm } from "react-icons/hi";
import { RiDeleteBin5Line } from "react-icons/ri";
import { BsMinecartLoaded } from "react-icons/bs";
import { SlLocationPin } from "react-icons/sl";
import { RxCross2 } from "react-icons/rx";
import { PiPhoneCallLight } from "react-icons/pi";
import { GoChevronRight } from "react-icons/go";
import { SyncLoader } from "react-spinners";
import { useNavigate } from 'react-router-dom';

const Cart =()=>{
    const [cartItems,setCartItems] =useState([]);
    const [total,setTotal] =useState(0);
    const [address,setAddress] =useState(null);
    const [phone,setPhone]=useState(null);
    const [showAddressForm,setShowAddressForm] =useState(false);
    const [newAddress,setNewAddress]=useState('');
    const [newPhone,setNewPhone]=useState("");
    const [restaurantId, setRestaurantId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);

    const navigate = useNavigate();

    const onClickAddMoreItems = () =>{
        if (restaurantId === null){
            navigate('/');

        }else{
            navigate(`/restaurant-menu/${restaurantId}`)

        }
        
    }

    //Fetch cart ,address
    const fetchCartAndDetails = async () =>{
        setLoading(true);
        setError(false);
        const token =Cookies.get("jwt_token");
        try {
            //fetch cart items
            const cartRes = await fetch("https://full-stack-project-mu-three.vercel.app/cart",{
                headers:{
                    Authorization:`Bearer ${token}`
                },
            });
            if (!cartRes.ok) {
                setError(true);
                setLoading(false);
                return;
            }
            const cartData=await cartRes.json();
            setCartItems(cartData.cartItems);
            setTotal(cartData.totalAmount); // we already send this from backend
            if (cartData.cartItems.length > 0) {
                setRestaurantId(cartData.cartItems[0].restaurant_id);
            }

            //fetch user address
            const userAddress =await fetch("https://full-stack-project-mu-three.vercel.app/user/address",{
                headers:{
                    Authorization:`Bearer ${token}`
                },
            });
            if (!userAddress.ok) {
                setError(true);
                setLoading(false);
                return;
            }
            const addressData = await userAddress.json();
            if (addressData.address) {
                setAddress(addressData.address.address);
                setPhone(addressData.address.phone);
            }
            setLoading(false);
        } catch (error) {
            setError(true);
            setLoading(false);
            console.log("Error fetching cart or address", error);
        }
    };

    useEffect(()=>{
        fetchCartAndDetails();
    },[]);


    //Increase Quantity
    const increaseQuantity = async (id) =>{
        const token=Cookies.get("jwt_token");
        await fetch(`https://full-stack-project-mu-three.vercel.app/cart/increase/${id}`,{
            method:'PUT',
            headers:{
                Authorization:`Bearer ${token}`
            }
        });
        fetchCartAndDetails();
    }

    // decrease quantity
    const decreaseQuantity= async (id) =>{
        const token = Cookies.get("jwt_token");
        await fetch(`https://full-stack-project-mu-three.vercel.app/cart/decrease/${id}`,{
            method:'PUT',
            headers:{
                Authorization:`Bearer ${token}`,

            }
        });
        fetchCartAndDetails();
    }

    //Delete item
    const deleteItem = async (id) =>{
        const token = Cookies.get("jwt_token");
        await fetch(`https://full-stack-project-mu-three.vercel.app/cart/remove/${id}`,{
            method:'DELETE',
            headers:{
                Authorization:`Bearer ${token}`,
            }
        });
        fetchCartAndDetails();
    }

    //save /update address
    const saveAddress = async () =>{
        const token = Cookies.get("jwt_token");
        const method = address ? "PUT" : "POST";
        const response = await fetch("https://full-stack-project-mu-three.vercel.app/user/address",
            {
                method,
                headers:{
                    Authorization:`Bearer ${token}`,
                    "Content-Type":"application/json",
                },
                body:JSON.stringify({address:newAddress,phone:newPhone})
            });

            const data = await response.json();
            if (response.ok){
                setAddress(newAddress);
                setPhone(newPhone);
                setShowAddressForm(false);
            }else{
                alert(data.error || "Error saving address")
            }
    };


    const placeOrder = async () =>{
        const token = Cookies.get("jwt_token");
        if(cartItems.length===0){
            alert("Your cart is empty")
            return;
            
        }
        if (!address || !phone){
            alert("Please add your address and phone number before placing the order.");
        }
        const response = await fetch("https://full-stack-project-mu-three.vercel.app/order/placeorder",{
            method:'POST',
            headers:{
                Authorization:`Bearer ${token}`,
                "Content-Type":"application/json",
            },
            body:JSON.stringify({
                cart_id:cartItems[0].cart_id,
                restaurant_id:cartItems[0].restaurant_id,
                address,
                phone,
                total_amount:total,
                payment_method:"COD", //for now 
            })
        })

        if(response.ok){
            
            setOrderSuccess(true);
            setTimeout(() =>{
                navigate('/');
            },2000);
            setCartItems([]);
            setTotal(0);
        }
    }



   


    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh]">
                <img src="https://res.cloudinary.com/dntolkoob/image/upload/w_1000,ar_1:1,c_fill,g_auto,e_art:hokusai/v1758892781/trio_failure_view_dba5rk.jpg"  className="w-[400px] h-[500px] outline-none" />
                <p className="text-[#666666] text-xl">Failed to load restaurants. Please try again later.</p>
            </div>
        );
    }
    if (loading) {
        return (
            <div className="text-center  flex flex-col items-center justify-center min-h-[90vh]">
                <SyncLoader color="#660029" size={15} />
                    
            </div>
        );
    }

    return (
        <div className="flex flex-col p-5">
            <div>
                <div className="flex flex-row items-center space-x-3">
                    <h2 className="text-[#ff1a75] font-semibold text-[32px]" > <BsMinecartLoaded /> </h2>
                    <h2 className="text-[#ff1a75] font-semibold text-[32px]" > Your Cart</h2>
                </div>
                <p className="text-[#737373]">{cartItems.length} items in your cart</p>
            </div>
            <div  className="flex flex-col space-y-4 mt-4">
                {cartItems.length === 0 ?(
                    <div className="flex flex-col items-center justify-center min-h-[60vh]">
                        <img src="https://assets.ccbp.in/frontend/react-js/nxt-watch-no-saved-videos-img.png"  className="mt-2 text-center w-[30%] sm:w-[90%] md:w-[50%] max-w-[400px] mb-3" />
                        <p className="text-[#666666] text-xl font-medium">Your cart is empty</p>
                    </div>

                ):(
                    cartItems.map((eachItem)=>(
                <div key={eachItem.cart_item_id} className="flex flex-row justify-between items-center border-[1px] border-[#ffcce0] p-3 rounded-md bg-tansparent" >
                    <div className="flex flex-row space-x-3 items-center">
                        <img src={eachItem.image_url} alt ={eachItem.name} width="80" className="rounded-md"/>
                        <div className="flex flex-col">
                            <p className="text-[#666666]">{eachItem.name}</p>
                            <p className="text-[#666666]">{eachItem.base_price}</p>
                        </div>
                    </div>
                    <div className="flex flex-row space-around items-center space-x-3">
                        <p className="p-1 text-[#ff1a75] text-[18px] border-[#ffe6f0] border-[1px] rounded-md cursor-pointer" onClick={()=>decreaseQuantity(eachItem.cart_item_id)}><HiMinusSm /></p>
                        <p className="text-[#ff1a75]">{eachItem.quantity}</p>
                        <p className="p-1 text-[#ff1a75] text-[18px] border-[#ffe6f0] border-[1px] rounded-md cursor-pointer" onClick={()=>increaseQuantity(eachItem.cart_item_id)}><HiOutlinePlusSm /></p>
                        
                    </div>
                    <div className="flex flex-row space-x-3 items-center">
                        <p className="text-[#ff1a75] text-[18px] font-semibold">{eachItem.total_price}</p>
                        <p className="p-1 text-[#ff1a75] text-[18px] border-[#ffe6f0] border-[1px] rounded-md cursor-pointer" onClick={()=>deleteItem(eachItem.cart_item_id)}><RiDeleteBin5Line /></p>
                    </div>

                </div>  
             ))
                )}
            </div>
            <div className="flex flex-row items-center border-[1px] border-[#ffcce0] p-3 rounded-md mt-2 bg-tansparent cursor-pointer" onClick={onClickAddMoreItems}>
                <p className="text-[#ff1a75] text-[24px]"><HiOutlinePlusSm /></p>
                <p className="text-[#737373] text-[20px] ml-1">Add more items</p>

            </div>
             
             {address ?(
                <div className="flex flex-col space-y-3 mt-4 p-4 border border-[#ffcce0] rounded-lg bg-white shadow-sm" >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 ">
                            <p className="text-[18px]"><SlLocationPin /></p>
                            <div>
                                <p className="text-[#262626] text-sm font-medium">Delivery Address</p>
                                <p className="text-[#4d4d4d] text-base">{address}</p>
                            </div>
                        </div>
                        
                        <p onClick={()=>setShowAddressForm(true)} className="text-[#404040] cursor-pointer"><GoChevronRight /></p>
                    </div>
                    <hr className="text-[#d9d9d9]" />
                    <div className="flex items-center space-x-2 mt-2">
                            <p><PiPhoneCallLight /></p>
                            <p className="text-[#808080] text-sm">Phone,<span className="text-[#262626] font-sm">{phone}</span> </p>
                            <p onClick={()=>setShowAddressForm(true)} className="text-[#404040] cursor-pointer ml-auto"><GoChevronRight /></p>
                        
                    </div>
                </div>
             ):(
                <div className="flex flex-row items-center border-[2px] border-[#ffcce0] p-3 rounded-md mt-2 bg-tansparent" onClick={()=>setShowAddressForm(true)}>
                    <p className="text-[#ff1a75] text-[24px]"><HiOutlinePlusSm /></p>
                    <p className="text-[#737373] text-[20px] ml-1"> Add Address</p>

                </div>
                
             )}

             {showAddressForm && (
                <div className="fixed inset-0 flex justify-center items-center backdrop-blur-sm z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-[90%] max-w-md relative ">
                        <button className="absolute top-2 right-2 text-gray-600 hover:text-black" onClick={()=>setShowAddressForm(false)}><RxCross2 size={24} /></button>
                        <h2 className="text-lg font-semibold mb-4">Add Address</h2>
                        <input type="text" placeholder="Enter Address" value={newAddress} onChange={(e) => setNewAddress(e.target.value)} className="w-full border p-2 rounded-md mb-3" />
                        <input type="text" placeholder="Enter Phone Number" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} className="w-full border p-2 rounded-md mb-4"/>
                        <button onClick={saveAddress} className="bg-[#ff1a75] text-[white] h-[40px] w-full p-2 cursor-pointer rounded-md text-center mt-2">Save Address</button>
                    </div>
                </div>
             )}

    

             <button className="bg-[#ff0066] text-white rounded-md p-2 h-[40px] w-[200px] self-center text-center cursor-pointer mt-5" onClick={placeOrder}>Place Order {total}</button>

             {orderSuccess && (
                <div className="fixed inset-0 bg-white z-50 flex flex-col items-center justify-center">
                    <img src="https://res.cloudinary.com/dntolkoob/image/upload/v1758810125/order_success_gif_vfmbpy.gif" alt="Order Success" className="w-64 h-64"/>
                    <p className="text-xl font-semibold text-green-600 mt-4">Order placed successfully</p>
                    <p className="text-gray-500 text-sm mt-2">Explore more items....</p>
                </div>
             )}

        </div>
    );



}

export default Cart; 