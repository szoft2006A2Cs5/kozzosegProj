import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NavbarStudent from './NavbarStudent'; 
import './StudentDashboard.css';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState({ nev: 'Betöltés...', iskola: 'Közösségi Szolgálat' });

  // 1. Ellenőrizzük, hogy be van-e lépve
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login'); 
      return;
    }

    const savedName = localStorage.getItem('userName');
    if (savedName) {
      setUser({ nev: savedName, iskola: 'Regisztrált Diák' });
    }
  }, [navigate]);

  // 2. Kijelentkezés funkció
  const handleLogout = () => {
    localStorage.clear();
    navigate('/'); 
  };

  const getInitial = () => {
    if (user.nev && user.nev !== 'Betöltés...') {
      return user.nev.charAt(0).toUpperCase();
    }
    return '👤';
  };

  return (
    <>
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      
      {/* FELSŐ MENÜ */}
      <NavbarStudent /> 

      <div className="dashboard-container" style={{ flex: 1, height: 'auto' }}>
        
        {/* --- BAL OLDALSÁV (SIDEBAR) --- 
            (Beburkolva a becsúszáshoz) */}
        <div className="dash-anim-wrapper">
          <aside className="sidebar">
            <div className="user-profile">
            <div className="avatar-placeholder" style={{
              width: '50px', height: '50px', borderRadius: '50%', 
              backgroundColor: '#1d4ed8', color: 'white', 
              display: 'flex', alignItems: 'center', justifyContent: 'center', 
              fontSize: '22px', fontWeight: 'bold'
            }}>
              {getInitial()}
            </div>
            <div className="user-info">
              <h3>{user.nev}</h3>
              <p>{user.iskola}</p>
            </div>
          </div>

          <nav className="sidebar-nav">
            <a href="#" className="nav-item active">
              <span style={{marginRight: '10px'}}>📊</span> Áttekintés
            </a>
            <a href="#" className="nav-item" onClick={(e) => { e.preventDefault(); navigate('/munkak'); }}>
              <span style={{marginRight: '10px'}}>💼</span> Munkakeresés
            </a>
            <a href="#" className="nav-item">
              <span style={{marginRight: '10px'}}>💬</span> Üzenetek
            </a>
            <a href="#" className="nav-item">
              <span style={{marginRight: '10px'}}>⚙️</span> Beállítások
            </a>
          </nav>

          <div className="sidebar-bottom">
            <button className="logout-btn" onClick={handleLogout} style={{
              width: '100%', padding: '12px', background: 'transparent', 
              border: 'none', color: '#ef4444', fontWeight: 'bold', 
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px'
            }}>
              🚪 Kijelentkezés
            </button>
          </div>
          </aside>
        </div> {/* <-- Sidebar wrapper vége --> */}

        {/* --- FŐ TARTALOM --- */}
        <main className="dashboard-main">
          
          <header className="main-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
            <div>
              <h1 style={{ margin: '0 0 5px 0', fontSize: '28px' }}>Irányítópult</h1>
              <p className="subtitle" style={{ color: '#64748b', margin: 0 }}>
                Üdvözöljük újra, {user.nev.split(' ')[0]}! Itt láthatod a közösségi szolgálatod előrehaladását.
              </p>
            </div>
            <button style={{
              padding: '10px 20px', backgroundColor: '#1d4ed8', color: 'white', 
              border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold'
            }}>
              📄 Igazolás letöltése
            </button>
          </header>

          {/* Felső statisztika kártya (50 óra progress bar) */}
          <section className="stats-grid" style={{ marginBottom: '30px' }}>
            
            {/* STAT KÁRTYA WRAPPER */}
            <div className="dash-anim-wrapper">
              <div className="stat-card" style={{ backgroundColor: 'white', padding: '25px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                  <div>
                    <h2 style={{ margin: '0 0 5px 0', fontSize: '18px' }}>Érettségi követelmény</h2>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>A kötelező 50 óra teljesítése</p>
                  </div>
                  <span style={{ padding: '5px 10px', backgroundColor: '#f1f5f9', color: '#64748b', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                    Kezdésre vár
                  </span>
                </div>
                
                <div className="progress-section">
                  <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '10px' }}>
                    <span style={{ fontSize: '36px', fontWeight: '800' }}>0</span>
                    <span style={{ fontSize: '16px', color: '#64748b', marginLeft: '8px' }}>/ 50 óra</span>
                    <span style={{ marginLeft: 'auto', fontSize: '18px', fontWeight: 'bold', color: '#1d4ed8' }}>0%</span>
                  </div>
                  
                  <div style={{ width: '100%', height: '12px', backgroundColor: '#f1f5f9', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ width: '0%', height: '100%', backgroundColor: '#1d4ed8', borderRadius: '10px', transition: 'width 0.5s' }}></div>
                  </div>
                </div>
              </div>
            </div> {/* <-- Stat kártya wrapper vége --> */}
            
          </section>

          {/* Alsó rész: Tevékenységek táblázata (Üres állapot) */}
          <section className="content-grid">
            
            {/* TÁBLÁZAT KÁRTYA WRAPPER */}
            <div className="dash-anim-wrapper">
              <div className="table-card" style={{ backgroundColor: 'white', padding: '25px', borderRadius: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px', marginBottom: '20px' }}>
                  <h3 style={{ margin: 0, fontSize: '18px' }}>Részletes tevékenységek</h3>
                </div>
                
                <div style={{ padding: '60px 20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '48px', marginBottom: '15px' }}>📭</div>
                  <h4 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#1e293b' }}>Még nincsenek rögzített óráid</h4>
                  <p style={{ margin: '0 0 25px 0', color: '#64748b', maxWidth: '400px', marginLeft: 'auto', marginRight: 'auto' }}>
                    Jelenleg egyetlen aktív közösségi szolgálatod sincs. Böngéssz a munkák között, és jelentkezz az első feladatodra!
                  </p>
                  <button 
                    onClick={() => navigate('/munkak')}
                    style={{
                      padding: '10px 24px', backgroundColor: '#f8fafc', color: '#1d4ed8', 
                      border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s'
                    }}
                  >
                    Munkák böngészése →
                  </button>
                </div>
              </div>
            </div> {/* <-- Táblázat kártya wrapper vége --> */}
            
          </section>
        </main>
        
      </div>
    </div>
    </>
  );
}