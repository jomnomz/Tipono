
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import {Button} from "@/components/ui/button";
import {useAuth} from "@/context/AuthContext.jsx"
import { Input } from "@/components/ui/input";

const API_URL = import.meta.env.VITE_API_URL

export default function LoginPage(){

    const navigate = useNavigate()

    const {loginAccount} = useAuth()

    const [email, setEmail] = useState("")
    const [error, setError] = useState("");

    async function handleLogin(e){
        e.preventDefault();
        setError("");

        try{
            const res = await fetch(`${API_URL}/account/${encodeURIComponent(email.trim())}`)
            if(!res.ok) throw new Error(`Server Returned: ${res.status}`)
            const account = await res.json()

            loginAccount(account)

            navigate(`/${account.shopSlug}/admin/orders`)
        }catch(err){
            setError(err.message)
        }
        
    }
    
    return(
        <div>
            <form className="w-xs border p-5 flex flex-col gap-3 rounded" onSubmit={handleLogin}>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} placeHolder="email"></Input>
                <Button className="w-full" disabled={!email.trim()} type="submit">Log in</Button>
                {error && <div>{error}</div>}
            </form>
        </div>
    )
}