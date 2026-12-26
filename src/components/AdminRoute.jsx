import {Navigate, useParams} from "react-router-dom"
import {useAuth} from "@/context/AuthContext.jsx"

export default function AdminRoute({children}){
    const {account} = useAuth()
    const {slug} = useParams()
    
    if (account.shopSlug !== slug) return <p>You don't have access to this shop.</p>
    return account ? children : <Navigate to="/login" replace />
}