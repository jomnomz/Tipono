import {Navigate} from "react-router-dom"
import {useAuth} from "@/context/AuthContext.jsx"

export default function AdminRoute({children}){
    const {auth} = useAuth()
    return auth === true ? children : <Navigate to="/login" replace />
}