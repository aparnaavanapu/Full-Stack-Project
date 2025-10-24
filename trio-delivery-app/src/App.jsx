import {BrowserRouter,Route,Routes} from 'react-router-dom'
import LoginRoute from './components/LoginRoute'
import SignupRoute from './components/SignupRoute'
import RegisterRestaurant from './components/registerRestaurant'
import UpdateRestaurantProfile from './components/updateRestaurant'
import ManageMenu from './components/ManageMenu'
import RestaurantMenu from './components/restaurantMenu'
import Cart from './components/Cart'
import NotFound from './components/NotFound'
import Home from './components/Home'
import ProtectedRoute from './components/ProtectedRoute'





const App=()=>{
  
  

  return(
    <BrowserRouter>
    <Routes>
      <Route exact path="/" element={<ProtectedRoute><Home/></ProtectedRoute>} />
      <Route exact path="/login" element={<LoginRoute/>}/>
      <Route exact path="/signup" element={<SignupRoute/>}/>
      <Route exact path="/register-restaurant" element={<ProtectedRoute><RegisterRestaurant /></ProtectedRoute>} />
      <Route exact path="/update-restaurant/:id" element={<ProtectedRoute><UpdateRestaurantProfile /></ProtectedRoute>} />
      <Route exact path="/manage-menu" element={<ProtectedRoute><ManageMenu/></ProtectedRoute>} />
      <Route exact path="/restaurant-menu/:restaurantId" element={<ProtectedRoute><RestaurantMenu/></ProtectedRoute>}/>
      <Route exact path="/cart" element={<ProtectedRoute><Cart/></ProtectedRoute>}/>
      <Route path="*" element={<NotFound/>}/>
    </Routes>
    </BrowserRouter>
  )



}

export default App