
import { useNavigate } from "react-router-dom";
import {Button} from "@/components/ui/button";
import {useAuth} from "@/context/AuthContext.jsx"

export default function LoginPage(){

    const {loginAsAdmin} = useAuth()
    const navigate = useNavigate()

    const handleLogin = () => {
        loginAsAdmin()
        navigate("/admin/orders")
    }
    
    return(
        <div>
            <Button onClick={handleLogin}>Log in As Admin</Button>
        </div>
    )
}