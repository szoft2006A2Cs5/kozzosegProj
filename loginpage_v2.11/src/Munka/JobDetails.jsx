import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import DynamicNavbar from '../Other/DynamicNavbar';
import './JobDetails.css';

export default function JobDetails() {
  const { id } = useParams(); 
  const navigate = useNavigate();
  
  const [job, setJob] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [similarJobs, setSimilarJobs] = useState([]);
  const [spotsLeft, setSpotsLeft] = useState(0);

  const [applicationStatus, setApplicationStatus] = useState("elküldve");
  const [showAuthModal, setShowAuthModal] = useState(false); 
  const [showSuccessModal, setShowSuccessModal] = useState(false); 
  const [showErrorModal, setShowErrorModal] = useState(false); 
  const [applyLoading, setApplyLoading] = useState(false);

  useEffect(() => {
    // 1. LÉPÉS: AZONNALI NULLÁZÁS ÉS FELGÖRGETÉS (Ez hiányzott eddig!)
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setLoading(true);
    setJob(null);
    setSimilarJobs([]);

    const fetchJobDetails = async () => {
      try {
        const munkaRes = await axios.get('https://localhost:7259/api/Munka');
        
        // Biztos ami biztos, Stringként hasonlítjuk össze!
        const foundJob = munkaRes.data.find(m => String(m.munka_id) === String(id));
        
        if (foundJob) {
          setJob(foundJob);

          // Szabad helyek lekérése
          try {
            const jelentkezesRes = await axios.get(`https://localhost:7259/api/Jelentkezes/munka/${id}`);
            const jelentkezokSzama = jelentkezesRes.data.length || 0;
            setSpotsLeft(Math.max(0, foundJob.letszam - jelentkezokSzama));
          } catch (jelErr) {
            console.error("Nem sikerült lekérni a jelentkezéseket:", jelErr);
            setSpotsLeft(foundJob.letszam); 
          }

          // --- HASONLÓ MUNKÁK: SZUPERSZIGORÚ SZŰRÉS ---
          const similar = munkaRes.data.filter(m => {
            if (!m || !m.statusz) return false;
            
            const isSameCategory = m.kategoria === foundJob.kategoria;
            // 1. szűrő: Nem lehet ugyanaz az ID
            const isNotCurrentId = String(m.munka_id) !== String(id);
            // 2. szűrő: Nem lehet teljesen ugyanaz a neve sem (kiszűri a teszt duplikátumokat)
            const isNotSameName = m.munka_nev.trim().toLowerCase() !== foundJob.munka_nev.trim().toLowerCase(); 
            const isActive = m.statusz.toLowerCase() === 'aktiv' || m.statusz.toLowerCase() === 'aktív';

            return isSameCategory && isNotCurrentId && isNotSameName && isActive;
          });

          // Rendezzük ID alapján csökkenőbe, majd levágjuk az első 3-at
          const topSimilar = similar.sort((a, b) => b.munka_id - a.munka_id).slice(0, 3);
          setSimilarJobs(topSimilar); 
          
          // Cég lekérése
          try {
            const cegRes = await axios.get(`https://localhost:7259/api/Ceg/${foundJob.ceg_id}`);
            setCompany(cegRes.data);
          } catch (cegErr) {
            console.error("Nem sikerült lekérni a céget", cegErr);
          }
        }
      } catch (error) {
        console.error("Hiba a munka lekérésekor:", error);
      } finally {
        // Miután MINDEN lefutott, levesszük a betöltést!
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [id]); // Minden URL változáskor újraindul az egész folyamat a nullázástól!

  const formatDateTime = (dateString) => {
    if (!dateString) return { date: '', time: '' };
    const d = new Date(dateString);
    const date = d.toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' });
    const time = d.toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' });
    const dayName = d.toLocaleDateString('hu-HU', { weekday: 'long' });
    return { date, time, dayName };
  };

  const handleApply = async () => {
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');

    if (!token || !userId) {
      setShowAuthModal(true);
      return;
    }

    setApplyLoading(true);
    try {
      const now = new Date();
      const tzOffset = now.getTimezoneOffset() * 60000;
      const localISOTime = (new Date(now - tzOffset)).toISOString().slice(0, 19); 

      await axios.post('https://localhost:7259/api/Jelentkezes', {
        munka_id: parseInt(id),
        diak_id: parseInt(userId),
        jelentkezes_ideje: localISOTime,
        munka_statusz: applicationStatus
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setShowSuccessModal(true);
      setSpotsLeft(prev => Math.max(0, prev - 1)); 
      
    } catch (error) {
      console.error("Hiba a jelentkezésnél:", error);
      setShowErrorModal(true);
    } finally {
      setApplyLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="job-details-page">
        <DynamicNavbar />
        <div style={{ textAlign: 'center', padding: '100px', fontSize: '20px' }}>⏳ Betöltés...</div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="job-details-page">
        <DynamicNavbar />
        <div style={{ textAlign: 'center', padding: '100px', fontSize: '20px' }}>❌ A munka nem található!</div>
      </div>
    );
  }

  const { date, time, dayName } = formatDateTime(job.idopont);

  return (
    <div className="job-details-page">
      <DynamicNavbar />

      <div className="jd-container">
        
        <div className="job-anim-wrapper jd-breadcrumb-section" style={{ animationDelay: '0.1s' }}>
          <div className="jd-breadcrumbs">
            <span onClick={() => navigate('/')}>Kezdőlap</span> &gt; <span onClick={() => navigate('/munkak')}>Munkák</span> &gt; <strong>{job.munka_nev}</strong>
          </div>
        </div>

        <div className="jd-layout">
          
          <div className="jd-left-column">
            <div className="job-anim-wrapper" style={{ animationDelay: '0.2s' }}>
              <div className="jd-header-card job-hover-card">
                <div className="jd-badges">
                  <span className="jd-badge category-badge">{job.kategoria || 'ÁLTALÁNOS'}</span>
                </div>
                <h1 className="jd-main-title">{job.munka_nev}</h1>

                <div className="jd-company-card job-hover-card">
                  <div className="jd-company-avatar">
                    {company?.cegnev ? company.cegnev.charAt(0).toUpperCase() : '🏢'}
                  </div>
                  <div className="jd-company-info">
                    <h3>{company?.cegnev || 'Közösségi Partner'}</h3>
                    <p>⭐ 4.8 (12 vélemény) • Partnerintézmény</p>
                  </div>
                  <button className="jd-profile-link-btn">Profil megtekintése</button>
                </div>
              </div>
            </div>

            <div className="job-anim-wrapper" style={{ animationDelay: '0.3s' }}>
              <div className="jd-content-card job-hover-card">
                <h2 className="jd-card-title">📄 A feladatról</h2>
                <div className="jd-description-text">
                  {job.leiras.split('\n').map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>

                <div className="jd-divider"></div>

                <h2 className="jd-card-title jd-req-title">✔️ Elvárások</h2>
                <div className="jd-requirements-grid">
                  <div className="jd-req-item"><span>✓</span> Precizitás és megbízhatóság</div>
                  <div className="jd-req-item"><span>✓</span> Min. {job.oraszam} óra vállalása</div>
                  <div className="jd-req-item"><span>✓</span> Megfelelő ruházat</div>
                  <div className="jd-req-item"><span>✓</span> Betöltött 16. életév</div>
                </div>
              </div>
            </div>
          </div>

          <div className="jd-right-column">
            
            <div className="job-anim-wrapper" style={{ animationDelay: '0.4s' }}>
              <div className="jd-card jd-reward-card job-hover-card">
                <p className="jd-reward-subtitle">Jutalmazás</p>
                <h2 className="jd-reward-title">⏳ {job.oraszam} óra <span>igazolt közösségi szolgálat</span></h2>
                
                <button 
                  className="jd-apply-btn" 
                  onClick={handleApply}
                  disabled={applyLoading || spotsLeft === 0}
                >
                  {applyLoading ? '⏳ Jelentkezés...' : (spotsLeft === 0 ? 'Megtelt' : 'Jelentkezés →')}
                </button>
                
                <div className="jd-action-buttons">
                  <button className="jd-action-btn">Mentés</button>
                  <button className="jd-action-btn">Megosztás</button>
                </div>
              </div>
            </div>

            <div className="job-anim-wrapper" style={{ animationDelay: '0.5s' }}>
              <div className="jd-card jd-info-card job-hover-card">
                <div className="jd-info-row">
                  <div className="jd-info-icon">📅</div>
                  <div className="jd-info-content">
                    <h4>Időpont</h4>
                    <p>{date}</p>
                    <span className="jd-sub-info">{dayName.charAt(0).toUpperCase() + dayName.slice(1)}, {time}-kor</span>
                    
                    {spotsLeft > 0 ? (
                      <span className="jd-spots-left">Még van {spotsLeft} szabad hely</span>
                    ) : (
                      <span className="jd-spots-left jd-spots-full">Elfogytak a helyek</span>
                    )}
                  </div>
                </div>

                <div className="jd-info-row">
                  <div className="jd-info-icon">📍</div>
                  <div className="jd-info-content">
                    <h4>Helyszín</h4>
                    <p>{job.cim}</p>
                  </div>
                </div>

                <div className="jd-map-container">
                  <img src="https://www.w3schools.com/w3images/map.jpg" alt="Térkép" className="jd-map-image" />
                  <button className="jd-map-btn">🗺️ Térkép megnyitása</button>
                </div>
              </div>
            </div>
          </div> 
        </div> 

        {/* --- HASONLÓ MUNKÁK SZEKCIÓ --- */}
        {similarJobs.length > 0 && (
          <div className="job-anim-wrapper jd-similar-section" style={{ animationDelay: '0.6s' }}>
            <h2 className="jd-card-title">Hasonló lehetőségek</h2>
            <div className="jd-similar-grid">
              {similarJobs.map((simJob) => (
                <div className="jd-similar-card job-hover-card" key={simJob.munka_id} onClick={() => navigate(`/munka-reszletek/${simJob.munka_id}`)}>
                  <div className="jd-similar-image-placeholder">🏢</div>
                  <div className="jd-similar-content">
                    <span className="jd-similar-category">{simJob.kategoria}</span>
                    <h3 className="jd-similar-title">{simJob.munka_nev}</h3>
                    <p className="jd-similar-company">{simJob.cim}</p>
                  </div>
                  <div className="jd-similar-footer">
                    <span className="jd-similar-date">📅 {formatDateTime(simJob.idopont).date}</span>
                    <span className="jd-similar-oraszamBadge">⏳ {simJob.oraszam} óra</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* MODALS */}
      {showAuthModal && (
        <div className="custom-modal-overlay" onClick={() => setShowAuthModal(false)}>
          <div className="custom-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon-container">
              <span className="modal-icon-x">✖</span>
            </div>
            <h2 className="modal-alert-title">Hiba történt a jelentkezés során</h2>
            <p className="modal-alert-text">Előbb be kell jelentkezned, hogy elküldhesd a jelentkezésedet erre a munkára!</p>
            <div className="modal-alert-buttons">
              <button className="modal-btn-back" onClick={() => setShowAuthModal(false)}>Vissza</button>
              <button className="modal-btn-login" onClick={() => navigate('/login')}>Bejelentkezés</button>
            </div>
          </div>
        </div>
      )}

      {showSuccessModal && (
        <div className="custom-modal-overlay" onClick={() => setShowSuccessModal(false)}>
          <div className="custom-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon-container success">
              <span className="modal-icon-check">✔</span>
            </div>
            <h2 className="modal-alert-title">Jelentkezés elküldve!</h2>
            <p className="modal-alert-text">Sikeresen jelentkeztél erre a feladatra. A cég hamarosan felveszi veled a kapcsolatot!</p>
            <div className="modal-alert-buttons">
              <button className="modal-btn-success" onClick={() => setShowSuccessModal(false)}>OK</button>
            </div>
          </div>
        </div>
      )}

      {showErrorModal && (
        <div className="custom-modal-overlay" onClick={() => setShowErrorModal(false)}>
          <div className="custom-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon-container">
              <span className="modal-icon-x">✖</span>
            </div>
            <h2 className="modal-alert-title">Hiba történt!</h2>
            <p className="modal-alert-text">Már egyszer jelentkeztél erre a munkára! Egy pozícióra csak egyszer adhatod le a jelentkezésedet.</p>
            <div className="modal-alert-buttons">
              <button className="modal-btn-back" onClick={() => setShowErrorModal(false)}>Vissza</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}