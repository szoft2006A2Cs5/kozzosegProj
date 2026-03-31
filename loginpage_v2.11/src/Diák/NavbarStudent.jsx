import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './NavbarStudent.css';

export default function NavbarStudent() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [completedHours, setCompletedHours] = useState(0);

  useEffect(() => {
    // Felhasználói név lekérése
    const name = localStorage.getItem('userName');
    setUserName(name || 'Diák');

    // Kamu óraszám a demóhoz (majd a backendből jön)
    setCompletedHours(40); 
  }, []);

  // Szín kalkulálása az óraszám alapján
  const getBadgeColor = () => {
    if (completedHours <= 15) return '#ef4444'; // Piros
    if (completedHours <= 35) return '#d48349'; // Narancssárga
    return '#22c55e'; // Zöld
  };

  return (
    <nav className="student-navbar">
      {/* Bal oldal: Kattintható Logo */}
      <div className="navbar-logo" onClick={() => navigate('/')}>
        <span className="logo-icon">🎓</span>
        <span className="logo-text">Ötven óra</span>
      </div>

      {/* Középső/Jobb oldal: Navigációs linkek és Számláló */}
      <div className="navbar-links">
        <Link to="/munkak" className="nav-link">Munkák</Link>
        <Link to="/profil" className="nav-link">Irányítópult</Link>
        <Link to="/segitseg" className="nav-link">Segítség</Link>
        
        {/* Visszatért Óraszám Kijelző - Kisebb, elegánsabb formában */}
        <div 
          className="hours-badge"
          title="Eddig teljesített órák"
          style={{
            borderColor: getBadgeColor(),
            color: getBadgeColor(),
          }}
        >
          ⏱️ {completedHours} / 50 óra
        </div>
      </div>

      {/* --- LETISZTULT PROFIL RÉSZ (Jobb szélre) --- */}
      <div className="navbar-profile-section">
        {/* Csak a név kiírva */}
        <span className="user-name-text">
          {userName}
        </span>
        
        {/* Kattintható profil ikon */}
        <div 
          onClick={() => navigate('/profil')}
          title="Ugrás az Irányítópultra"
          className="user-profile-icon"
        >
          👤
        </div>
      </div>
    </nav>
  );
}