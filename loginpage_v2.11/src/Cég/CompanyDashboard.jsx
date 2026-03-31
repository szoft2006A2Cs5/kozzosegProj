import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import DynamicNavbar from '../Other/DynamicNavbar';
import './CompanyDashboard.css';

export default function CompanyDashboard() {
  const navigate = useNavigate();
  
  // 1. Cégadatok állapota
  const [companyData, setCompanyData] = useState({
    cegnev: localStorage.getItem('userName') || 'Betöltés...',
    ceg_email: '',
    cim: '',
    adoszam: '',
    telefonszam: '',
    weboldal: 'Nincs megadva weboldal',
    bemutatkozas: 'Nincs megadva bemutatkozás.'
  });

  // 2. Aktuális munkák állapota
  const [activeJobs, setActiveJobs] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const userId = localStorage.getItem('userId');
      const token = localStorage.getItem('token');

      if (!userId) return;

      try {
        // --- CÉGADATOK LEKÉRÉSE ---
        const cegResponse = await axios.get(`https://localhost:7259/api/Ceg/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (cegResponse.data) {
          setCompanyData(prev => ({
            ...prev,
            cegnev: cegResponse.data.cegnev || cegResponse.data.Cegnev || prev.cegnev,
            ceg_email: cegResponse.data.ceg_email || cegResponse.data.cegEmail || prev.ceg_email,
            cim: cegResponse.data.cim || cegResponse.data.Cim || prev.cim,
            adoszam: cegResponse.data.adoszam || cegResponse.data.Adoszam || prev.adoszam,
            telefonszam: cegResponse.data.telefonszam || cegResponse.data.Telefonszam || prev.telefonszam
          }));
        }

        // --- MUNKÁK LEKÉRÉSE ÉS SZŰRÉSE ---
        const munkaResponse = await axios.get(`https://localhost:7259/api/Munka`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (munkaResponse.data) {
          const myJobs = munkaResponse.data.filter(job => job.ceg_id === parseInt(userId));
          const latestTwoJobs = myJobs.reverse().slice(0, 2);
          setActiveJobs(latestTwoJobs);
        }

      } catch (error) {
        console.error("❌ Hiba az adatok lekérésekor:", error);
      }
    };

    fetchData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCompanyData(prev => ({ ...prev, [name]: value }));
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('hu-HU', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="company-dashboard-page">
      <DynamicNavbar />

      <div className="company-dashboard-container">
        
        {/* --- BAL OLDALI MENÜ --- */}
        {/* JAVÍTVA: A wrapper most már KIZÁRÓLAG az aside-ot csomagolja be! */}
        <div className="dash-anim-wrapper">
          <aside className="company-sidebar">
            <div className="sidebar-menu">
              <button className="sidebar-btn active">
                <span className="icon">👤</span> Profil
              </button>
              <button className="sidebar-btn" onClick={() => navigate('/ceg-munkak')}>
                <span className="icon">💼</span> Munkáim
              </button>
              <button className="sidebar-btn" onClick={() => navigate('/jelentkezok')}>
                <span className="icon">👥</span> Jelentkezők
                <span className="badge-count">0</span>
              </button>
              <button className="sidebar-btn" onClick={() => navigate('/uj-hirdetes')}>
                <span className="icon">📝</span> Új hirdetés
              </button>
              <button className="sidebar-btn">
                <span className="icon">⚙️</span> Beállítások
              </button>
            </div>

            <div className="sidebar-bottom">
              <div className="sidebar-user-info">
                <div className="user-avatar">🏢</div>
                <div className="user-details">
                  <strong>{companyData.cegnev}</strong>
                  <span>{companyData.ceg_email || 'Nincs email'}</span>
                </div>
              </div>
              <button className="sidebar-logout-btn" onClick={handleLogout}>
                <span className="icon">🚪</span> Kijelentkezés
              </button>
            </div>
          </aside>
        </div> {/* <--- ITT ZÁRÓDIK A SIDEBAR WRAPPERE! */}

        {/* --- FŐ TARTALOM --- */}
        <main className="company-main-content">
          <header className="main-header">
            <div className="breadcrumbs">
              Főoldal / Vállalati Portál / <strong>Profil</strong>
            </div>
            <h1>Üdvözöljük, {companyData.cegnev}</h1>
          </header>

          <section className="stats-row">
            {/* 1. Statisztika kártya becsomagolva */}
            <div className="dash-anim-wrapper">
              <div className="stat-card hover-card">
                <div className="stat-header">
                  <h3>Biztosított órák</h3>
                  <div className="stat-icon blue-icon">🕒</div>
                </div>
                <div className="stat-value"><strong>0</strong> <span>óra</span></div>
              </div>
            </div>

            {/* 2. Statisztika kártya becsomagolva */}
            <div className="dash-anim-wrapper">
              <div className="stat-card hover-card">
                <div className="stat-header">
                  <h3>Fogadott diákok</h3>
                  <div className="stat-icon blue-icon">🎓</div>
                </div>
                <div className="stat-value"><strong>0</strong> <span>diák</span></div>
              </div>
            </div>

            {/* 3. Statisztika kártya becsomagolva */}
            <div className="dash-anim-wrapper">
              <div className="stat-card hover-card">
                <div className="stat-header">
                  <h3>Aktív hirdetések</h3>
                  <div className="stat-icon blue-icon">📢</div>
                </div>
                <div className="stat-value"><strong>{activeJobs.length}</strong> <span>aktív</span></div>
              </div>
            </div>
          </section>

          <section className="dashboard-grid">
            
            {/* BAL OSZLOP: Cégadatok kártya becsomagolva */}
            <div className="dash-anim-wrapper">
              <div className="edit-profile-card hover-card">
                <div className="card-header">
                  <h2>🏢 Cégadatok szerkesztése</h2>
                  <span className="status-badge editing">Szerkesztés alatt</span>
                </div>
                
                <form className="edit-form">
                  <div className="form-row">
                    <div className="input-group">
                      <label>Cégnév</label>
                      <input type="text" name="cegnev" value={companyData.cegnev} onChange={handleInputChange} />
                    </div>
                    <div className="input-group">
                      <label>Cégjegyzékszám / Adószám</label>
                      <input type="text" name="adoszam" value={companyData.adoszam} onChange={handleInputChange} />
                    </div>
                  </div>

                  <div className="input-group">
                    <label>Székhely Címe</label>
                    <div className="input-with-icon">
                      <span>📍</span>
                      <input type="text" name="cim" value={companyData.cim} onChange={handleInputChange} />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="input-group">
                      <label>Telefonszám</label>
                      <div className="input-with-icon">
                        <span>📞</span>
                        <input type="text" name="telefonszam" value={companyData.telefonszam} onChange={handleInputChange} />
                      </div>
                    </div>
                    <div className="input-group">
                      <label>Kapcsolattartó Email</label>
                      <input type="email" name="ceg_email" value={companyData.ceg_email} onChange={handleInputChange} />
                    </div>
                  </div>

                  <div className="input-group">
                    <label>Rövid bemutatkozás</label>
                    <textarea rows="4" name="bemutatkozas" value={companyData.bemutatkozas} onChange={handleInputChange}></textarea>
                  </div>

                  <div className="form-actions">
                    <button type="button" className="btn-secondary">Mégsem</button>
                    <button type="button" className="btn-primary">💾 Változtatások mentése</button>
                  </div>
                </form>
              </div>
            </div>

            {/* JOBB OSZLOP (Quick post + Aktív munkák) */}
            <div className="right-column">
              
              {/* Új munka gomb becsomagolva */}
              <div className="dash-anim-wrapper">
                <div className="quick-post-card hover-card">
                  <div className="card-header">
                    <div>
                      <h2>Új munka meghirdetése</h2>
                      <p>Hozzon létre egy új lehetőséget diákok számára.</p>
                    </div>
                    <button className="add-icon-btn" onClick={() => navigate('/uj-hirdetes')}>+</button>
                  </div>
                  <div className="quick-post-form">
                    <button className="btn-primary full-width" onClick={() => navigate('/uj-hirdetes')} style={{ padding: '15px', fontSize: '15px' }}>
                      + Űrlap megnyitása
                    </button>
                  </div>
                </div>
              </div>

              {/* Aktív munkák lista becsomagolva */}
              <div className="dash-anim-wrapper">
                <div className="active-jobs-card hover-card">
                  <div className="card-header">
                    <h2>Aktuális munkák</h2>
                    <span className="text-link" onClick={() => navigate('/ceg-munkak')}>Összes megtekintése</span>
                  </div>
                  
                  <div className="job-list">
                    {activeJobs.length === 0 ? (
                      <p style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', margin: '20px 0' }}>
                        Még nincs aktív hirdetésed.
                      </p>
                    ) : (
                      activeJobs.map((job) => (
                        <div className="job-item" key={job.munka_id}>
                          <div className="job-item-header">
                            <div>
                              <h4>{job.munka_nev}</h4>
                              <span className="job-date">Kezdés: {formatDate(job.idopont)}</span>
                            </div>
                            <span className={`job-status ${job.statusz?.toLowerCase() === 'aktiv' || job.statusz?.toLowerCase() === 'aktív' ? 'green' : 'yellow'}`}>
                              {job.statusz || 'Aktív'}
                            </span>
                          </div>
                          <div className="job-details-mini">
                            <span>👥 0/{job.letszam} jelentkező</span>
                            <span>🕒 {job.oraszam} óra</span>
                          </div>
                          <div className="job-actions">
                            <button className="btn-outline">Szerkesztés</button>
                            <button className="btn-outline">Lezárás</button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

            </div>
          </section>
        </main>
      </div>
    </div>
  );
}