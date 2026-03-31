import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./LandingPage";
import Login from "./Vendég/Login";
import Munkak from "./Munka/Munkak";
import Cegeknek from "./Other/Cegeknek";
import Rolunk from "./Other/Rolunk";
import Segitseg from "./Other/Segitseg";
import StudentDashboard from "./Diák/StudentDashboard"; // Ezt importáld!
import CompanyDashboard from "./Cég/CompanyDashboard"; // Ezt is importáld, ha még nincs
import UjHirdetes from "./Munka/UjHirdetes";
import JobDetails from "./Munka/JobDetails"; // Ez az új részletek oldal
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/munkak" element={<Munkak />} />
        <Route path="/cegeknek" element={<Cegeknek />} />
        <Route path="/rolunk" element={<Rolunk />} />
        <Route path="/segitseg" element={<Segitseg />} />
        
        
        {/* Ide jön az új profil útvonal! */}
        <Route path="/profil" element={<StudentDashboard />} /> 
        <Route path="/ceg-profil" element={<CompanyDashboard />} />
        <Route path="/uj-hirdetes" element={<UjHirdetes />} />
        <Route path="/munka-reszletek/:id" element={<JobDetails />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;