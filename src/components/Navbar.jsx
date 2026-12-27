import { NavLink } from "react-router-dom";
import "./Navbar.css"

function Navbar() {
    return (
        <nav className = "navbar">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/leaderboard">Leaderboard</NavLink>
            <NavLink to="/teams">Teams</NavLink>
            <NavLink to="/ims">IMS</NavLink>
            <NavLink to="/club-champs">Club Champs</NavLink>
            <NavLink to="/events">Events</NavLink>
        </nav>
    );
}

export default Navbar;