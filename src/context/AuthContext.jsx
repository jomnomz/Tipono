import {createContext, useContext, useState} from "react"

const AuthContext = createContext()
export default function AuthProvider({children}){
    const [account, setAccount] = useState(null)
    const loginAccount = (account) => setAccount(account)
    const logout = () => setAccount(null)

    return(
        <AuthContext.Provider value={{account, loginAccount, logout}}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)