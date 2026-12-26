import {NavLink} from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {useAuth} from "@/context/AuthContext.jsx"

export default function GuestNavBar(){

    const {logout} = useAuth()
    const {account} = useAuth()
    const navigate = useNavigate()
    const handleLogout = () => {
        logout()
        navigate("/login")
    }
    return(
        <>
            <nav className="flex flex-row gap-5">
                {/* <NavLink to="admin/orders" end>orders</NavLink> */}
                <div>{account?.shopName}</div>
                <Button onClick={handleLogout}>Logout</Button>
            </nav>
        </>
    )
}