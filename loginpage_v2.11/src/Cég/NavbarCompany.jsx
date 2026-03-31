import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './NavbarCompany.css'; // A céges CSS

export default function NavbarCompany() {
  const navigate = useNavigate();
  const [companyName, setCompanyName] = useState('');

  useEffect(() => {
    // Cégnév lekérése a localStorage-ból
    const name = localStorage.getItem('userName');
    setCompanyName(name || 'Vállalat');
  }, []);

  return (
    <nav className="company-navbar">
      {/* Bal oldal: Kattintható Logo */}
      <div className="navbar-logo" onClick={() => navigate('/')}>
        <span className="logo-icon">💼</span> {/* Más ikon a cégnek! */}
        <span className="logo-text">Ötven óra <span className="logo-badge">CÉGEKNEK</span></span>
      </div>

      {/* Középső/Jobb oldal: Navigációs linkek */}
      <div className="navbar-links">
        
        <Link to="/uj-hirdetes" className="nav-link highlight-link">+ Új hirdetés</Link>
        <Link to="/jelentkezok" className="nav-link">Jelentkezők</Link>
      </div>

      {/* --- PROFIL RÉSZ (Jobb szélre) --- */}
      <div className="navbar-profile-section">
        {/* Cégnév kiírva */}
        <span className="company-name-text">
          {companyName}
        </span>
        
        {/* Kattintható profil ikon cégeknek (pl. egy kis épület vagy táska ikon) */}
        <div 
          onClick={() => navigate('/ceg-profil')}
          title="Cégadatok szerkesztése"
          className="company-profile-icon"
        >
          🏢
        </div>
      </div>
    </nav>
  );
}