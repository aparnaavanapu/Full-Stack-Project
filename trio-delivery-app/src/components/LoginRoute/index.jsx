import {useState} from 'react'
import Cookies from 'js-cookie'
import {useNavigate} from 'react-router-dom'


const LoginRoute=()=>{

    const [userEmail,setUserEmail]=useState('')
    const [userPassword,setUserPassword]=useState('')
    const [showErrorMsg,setShowErrorMsg]=useState('')
    const navigate=useNavigate()

    
    const onchangeEmail=(event)=>{
        setUserEmail(event.target.value)
    }

    const onChangePassword=(event)=>{
        setUserPassword(event.target.value)
    }

    const loginsuccess=(jwt_token)=>{
        
        console.log("Received Token:", jwt_token); // Debugging before setting
        Cookies.set("jwt_token", jwt_token, { expires: 1 });
        //console.log("Stored Token:", Cookies.get("jwt_token")); // Debugging after setting
    
        navigate("/");
    }

    const loginFailure=(error_msg)=>{
        setShowErrorMsg(error_msg)
        alert(error_msg);

    }

    const gotoSignup=()=>{
        navigate('/signup')
    }


    const onSubmitLoginForm=async (event)=>{
        event.preventDefault();
        const url="https://full-stack-project-mu-three.vercel.app/api/auth/login";
        const details={ email: userEmail, password: userPassword };
        const options={
            method:'POST',
            headers: {
                "Content-Type": "application/json", 
            },
            body:JSON.stringify(details)

        }
        const response=await fetch(url,options)
        const data=await response.json()
        //console.log(data)
        if(response.ok===true){
            loginsuccess(data.jwtToken)
            Cookies.set("jwt_token", data.jwtToken, { expires: 1 });
        }
        else{
            loginFailure(data.error_msg)
        }
    }
    
    
    const renderEmail=()=>{
        return(
            <div className="flex flex-col space-y-1">
                <label htmlFor="email" className="text-gray-700 text-md font-medium">EMAIL</label>
                <input type="email" value={userEmail} placeholder="Email" onChange={onchangeEmail} id="email" className="w-full h-10 px-3 border border-gray-400 rounded-md outline-none focus:border-[#53acac] focus:ring-1 focus:ring-[#53acac]" />
            </div>
        )
    }

    const renderPassword=()=>{
        return(
            <div className="flex flex-col space-y-1">
            <label htmlFor="password" className="text-gray-700 text-md font-medium">PASSWORD</label>
            <input type="password" value={userPassword} placeholder="Password" onChange={onChangePassword} id="password" className="w-full h-10 px-3 border border-gray-400 rounded-md outline-none focus:border-[#53acac] focus:ring-1 focus:ring-[#53acac]" />
            </div>
        )
    }

    

    return(
        <div className="flex flex-col items-center justify-center min-h-screen p-5 bg-gray-100">
            <form className="w-full max-w-md bg-white shadow-md rounded-lg p-6 flex flex-col space-y-4" onSubmit={onSubmitLoginForm}  >
                <p className="text-[#404040] font-semibold text-3xl">Login</p>
                {renderEmail()}
                {renderPassword()}
                <button type="submit" className="w-full h-10 bg-[#ff1a75] text-white font-medium rounded-md hover:bg-pink-600 transition duration-300 cursor-pointer">Login</button>
                {showErrorMsg&&<p className="text-red-500 text-sm text-center">{showErrorMsg}</p>}
                <h1 className="text-[#4d4d4d]">New to Trio? <span className="text-[#ff1a75] font-semibold cursor-pointer" onClick={gotoSignup} >Signup</span></h1>
            </form>
        </div>
    )


    

}

export default LoginRoute