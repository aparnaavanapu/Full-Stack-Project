import { useState } from "react";
import Cookies from "js-cookie";
import {useNavigate} from "react-router-dom"

const SignupRoute = () => {
  const [userMail, setUserMail] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [username, setUsername] = useState(""); 
  const [showErrmsg, setShowErrmsg] = useState("");
  const navigate=useNavigate()


  const signupSuccess = (jwt_token) => {
    Cookies.set("jwt_token", jwt_token, { expires: 30 });
    
  };

  const gotoLogin=()=>{
    navigate('/login')
  }

  const signupFailure = (error_msg) => {
    setShowErrmsg(error_msg);
  };

  const onSubmitForm = async (event) => {
    event.preventDefault();
    const url = "https://full-stack-project-mu-three.vercel.app/api/auth/signup";

    const userDetails = {
      name:username,  
      email: userMail,  // ✅ Backend expects "email"
      password: userPassword,  // ✅ Backend expects "password"
    };

    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json", 
      },
      body: JSON.stringify(userDetails),
    };

    try {
      const response = await fetch(url, options);
      const data = await response.json(); 
      console.log(data);

      if (response.ok) {
        signupSuccess(data.jwt_token);
        navigate('/login')
      } else {
        signupFailure(data.error); 
      }
    } catch (error) {
      console.error("Fetch error:", error);
      signupFailure("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-5 bg-gray-100">
      <form className="w-full max-w-md bg-white shadow-md rounded-lg p-6 flex flex-col space-y-4" onSubmit={onSubmitForm}>
        <h1 className="text-[#404040] font-semibold text-3xl">Signup</h1>

        <div className="flex flex-col space-y-1">
          <label htmlFor="username" className="text-gray-700 text-md font-medium">USERNAME</label>
          <input type="text" value={username} placeholder="Username" id="username" onChange={(e) => setUsername(e.target.value)} className="w-full h-10 px-3 border border-gray-400 rounded-md outline-none focus:border-[#53acac] focus:ring-1 focus:ring-[#53acac]"/>
        </div>

        <div className="flex flex-col space-y-1">
          <label htmlFor="email" className="text-gray-700 text-md font-medium">EMAIL</label>
          <input type="email" value={userMail} placeholder="Email" id="email" onChange={(e) => setUserMail(e.target.value)} className="w-full h-10 px-3 border border-gray-400 rounded-md outline-none focus:border-[#53acac] focus:ring-1 focus:ring-[#53acac]" />
        </div>

        <div className="flex flex-col space-y-1">
          <label htmlFor="password" className="text-gray-700 text-md font-medium">PASSWORD</label>
          <input type="password" value={userPassword} id="password" onChange={(e) => setUserPassword(e.target.value)} placeholder="Enter password" className="w-full h-10 px-3 border border-gray-400 rounded-md outline-none focus:border-[#53acac] focus:ring-1 focus:ring-[#53acac]"/>
        </div>

        <button type="submit" className="w-full h-10 bg-[#ff1a75] text-white font-medium rounded-md hover:bg-pink-600 transition duration-300 cursor-pointer">Create Account</button>

        {showErrmsg && <p className="text-red-500 text-sm text-center">{showErrmsg}</p>}

        <p className="text-[#4d4d4d]">Already have an account? <span className="text-[#ff1a75] font-semibold cursor-pointer" onClick={gotoLogin}>Login</span></p>
      </form>
    </div>
  );
};

export default SignupRoute;
