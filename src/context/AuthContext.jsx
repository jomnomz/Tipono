import {createContext, useContext, useState} from "react"

const AuthContext = createContext()
export default function AuthProvider({children}){
    const [auth, setAuth] = useState(false)
    const loginValid = () => setAuth(true)
    const logout = () => setAuth(false)

    return(
        <AuthContext.Provider value={{auth, loginValid, logout}}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)