
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import {Button} from "@/components/ui/button";
import {useAuth} from "@/context/AuthContext.jsx"
import { Input } from "@/components/ui/input";

const API_URL = import.meta.env.VITE_API_URL

export default function LoginPage(){

    const navigate = useNavigate()

     const {loginValid} = useAuth()

    const [email, setEmail] = useState("")
    const [error, setError] = useState("");

    async function handleLogin(e){
        e.preventDefault();
        setError("");

        try{
            const res = await fetch(`${API_URL}/account/${email}`)
            if(!res.ok) throw new Error(`Server Returned: ${res.status}`)
            const account = await res.json()

            loginValid()

            const slug = account.shopSlug

            navigate(`/${slug}/admin/orders`)
        }catch(err){
            setError(err.message)
        }
        
    }
    
    return(
        <div>
            <form onSubmit={handleLogin}>
                <Input value={email} onChange={(e) => setEmail(e.target.value)}></Input>
                <Button type="submit">Log in As Admin</Button>
                {error && <div>{error}</div>}
            </form>
        </div>
    )
}