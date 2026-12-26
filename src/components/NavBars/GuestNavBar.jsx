import { useNavigate } from "react-router-dom";
export default function GuestNavBar({shop}){

    return(
        <>
            <nav className="flex flex-row gap-5">
                <div>{shop.shopName}</div>
                {/* <NavLink to="/" end>shopPage</NavLink> */}
            </nav>
        </>
    )
}