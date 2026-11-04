import "./App.css";
import UserForm from "./components/UserForm";
import RegForm from "./components/RegForm";
import LoginForm from "./components/LoginForm";
import Home from "./components/home";
import Navbar from "./components/navbar";
import TermekLista from "./components/termeklista";
import Footer from "./components/footer";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

function App() {
    return (
        <Router>
            <Navbar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/termekek" element={<TermekLista />} />
                <Route path="/login" element={<LoginForm />} />
                <Route path="/register" element={<RegForm />} />
                <Route path="/users" element={<UserForm />} />
            </Routes>
            <Footer />
        </Router>
    );
}

export default App;
