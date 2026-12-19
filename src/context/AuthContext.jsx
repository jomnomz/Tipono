import {createContext, useContext, useState} from "react"

const AuthContext = createContext()
export default function AuthProvider({children}){
    const [user, setUser] = useState({role: "guest"})
    const loginAsAdmin = () => setUser({role: "admin"})
    const logout = () => setUser({role: "guest"})

    return(
        <AuthContext.Provider value={{user, loginAsAdmin, logout}}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)