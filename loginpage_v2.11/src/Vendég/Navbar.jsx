import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Navbar.css'; // BEKÖTÖTTÜK AZ ÚJ CSS-T!

export default function Navbar() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const name = localStorage.getItem('userName');
    
    if (token) {
      setIsLoggedIn(true);
      setUserName(name || 'Profilom');
    }
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    navigate('/');
  };

  return (
    <nav className="lp-navbar">
      {/* Bal oldal: Logó */}
      <div className="lp-logo" onClick={() => navigate('/')}>
        <span className="logo-icon">🎓</span>
        <span className="logo-text">Ötven óra</span>
      </div>
      
      {/* Jobb oldal: Linkek és Gombok */}
      <div className="lp-right-section">
        
        {/* Navigációs linkek + Vendég plecsni */}
        <div className="lp-nav-links">
          <span onClick={() => navigate('/munkak')}>Munkák</span>
          <span onClick={() => navigate('/cegeknek')}>Cégeknek</span>
          <span onClick={() => navigate('/rolunk')}>Rólunk</span>
          <span onClick={() => navigate('/segitseg')}>Segítség</span>
          
          {/* Vendég / Felhasználó jelölő */}
          {!isLoggedIn && (
            <span className="guest-badge">Vendég</span>
          )}
        </div>
        
        {/* Gombok (Animált rész) */}
        <div className="lp-auth-buttons">
          {isLoggedIn ? (
            // BEJELENTKEZETT ÁLLAPOT
            <>
              <button className="auth-btn-logged auth-profile" onClick={() => navigate('/profil')}>
                👤 {userName}
              </button>
              <button className="auth-btn-logged auth-logout" onClick={handleLogout}>
                Kijelentkezés
              </button>
            </>
          ) : (
            // VENDÉG ÁLLAPOT (Animált gombok)
            <>
              {/* Bejelentkezés Gomb */}
              <button className="animated-auth-btn login-btn" onClick={() => navigate('/login')}>
                <div className="btn-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </div>
                <span className="btn-text">Bejelentkezés</span>
              </button>

              {/* Regisztráció Gomb */}
              <button className="animated-auth-btn register-btn" onClick={() => navigate('/login')}>
                <div className="btn-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 5v14M5 12h14"/>
                  </svg>
                </div>
                <span className="btn-text">Regisztráció</span>
              </button>
            </>
          )}
        </div>
        
      </div>
    </nav>
  );
}