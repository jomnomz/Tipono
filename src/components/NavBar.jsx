import { NavLink } from "react-router-dom";

function NavBar(){
    return(
        <nav className="flex flex-row gap-5">
            <NavLink to="/" end>shopPage</NavLink>
            <NavLink to="/adminOrders">adminPages</NavLink>
        </nav>
    )
}

export default NavBar