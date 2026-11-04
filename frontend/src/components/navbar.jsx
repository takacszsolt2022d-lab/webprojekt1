import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import axios from "axios";

export default function Navbar() {
    const [user, setUser] = useState(null);
    const [logoutError, setLogoutError] = useState("");
    const location = useLocation();

    useEffect(() => {
        axios.get("http://localhost:3000/users/me", { withCredentials: true })
            .then((response) => setUser(response.data.user))
            .catch((error) => {
                if (error.response?.status !== 401) {
                    console.error("Nem sikerült ellenőrizni a bejelentkezést:", error);
                }
            });
    }, [location.pathname]);

    async function handleLogout() {
        setLogoutError("");
        try {
            await axios.post("http://localhost:3000/users/logout", {}, { withCredentials: true });
            setUser(null);
        } catch (error) {
            console.error("Nem sikerült kijelentkezni:", error);
            setLogoutError("Nem sikerült kijelentkezni. Próbáld újra.");
        }
    }

    return (
        <nav className="app-nav">
            <NavLink to="/">Kezdőlap</NavLink>
            <NavLink to="/termekek">Termékek</NavLink>
            <NavLink to="/users">Felhasználói profil</NavLink>
            <NavLink to="/register">Regisztráció</NavLink>
            {user ? (
                <>
                    <span>Bejelentkezve: {user.name}</span>
                    <button type="button" onClick={handleLogout}>Kijelentkezés</button>
                </>
            ) : (
                <NavLink to="/login">Bejelentkezés</NavLink>
            )}
            {logoutError && <span role="alert">{logoutError}</span>}
        </nav>
    );
}
