import React, { useState, useEffect } from 'react';
import Navbar from '../Vendég/Navbar';
import { useNavigate } from 'react-router-dom';
import NavbarStudent from '../Diák/NavbarStudent';
import axios from 'axios';
import './Munkak.css';

const Munkak = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState(null);

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Szűrők
  const [searchTerm, setSearchTerm] = useState('');
  const [hoursRange, setHoursRange] = useState([1, 50]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [locationSearch, setLocationSearch] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
      setUserType(localStorage.getItem('userType'));
    }

    const fetchJobs = async () => {
      try {
        const response = await axios.get('https://localhost:7259/api/Munka', {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });

        if (response.data) {
          const aktivMunkak = response.data.filter(m => m.statusz === 'aktiv' || m.statusz === 'aktív');
          setJobs(aktivMunkak.reverse());

          console.log("🕵️‍♂️ MUNKÁK A BACKENDBŐL:", aktivMunkak);
        }
      } catch (error) {
        console.error("Hiba a munkák lekérésekor:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const handleDetails = (jobId) => {
    // Simán átirányítjuk a részletek oldalra, és beletesszük az URL-be az ID-t
    navigate(`/munka-reszletek/${jobId}`);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategories(prev => 
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  const clearFilters = () => {
    setSearchTerm('');
    setHoursRange([1, 50]);
    setSelectedCategories([]);
    setLocationSearch('');
  };

  const filteredJobs = jobs.filter((job) => {
    const lowerSearch = searchTerm.toLowerCase();
    
    // ITT A VARÁZSLAT: A backend miatt most már a job.ceg.cegnev is létezik!
    const safeTitle = job.munka_nev ? job.munka_nev.toLowerCase() : '';
    const safeCompany = (job.ceg?.cegnev || job.ceg?.Cegnev || 'Közösségi Partner').toLowerCase();
    const safeDesc = job.leiras ? job.leiras.toLowerCase() : '';
    const safeLoc = job.cim ? job.cim.toLowerCase() : '';
    const safeCat = job.kategoria ? job.kategoria.toLowerCase() : '';

    const matchSearch = searchTerm === '' ||
                        safeTitle.includes(lowerSearch) || 
                        safeCompany.includes(lowerSearch) ||
                        safeDesc.includes(lowerSearch);
    
    const matchHours = job.oraszam >= hoursRange[0] && job.oraszam <= hoursRange[1];
    const matchCategory = selectedCategories.length === 0 || selectedCategories.includes(safeCat);
    const matchLocation = locationSearch === '' || safeLoc.includes(locationSearch.toLowerCase());
    
    return matchSearch && matchHours && matchCategory && matchLocation;
  });

  return (
    <div className="munkak-page-container">
      {isLoggedIn && userType === 'diak' ? <NavbarStudent /> : <Navbar />}

      <div className="munkak-layout-wrapper">
        <aside className="munkak-sidebar">
          <header className="sidebar-header">
            <span className="filter-icon">🌐</span>
            <h2>Szűrők</h2>
          </header>

          <section className="filter-section">
            <label htmlFor="search">KERESÉS</label>
            <div className="search-input-wrapper">
              <span className="search-icon">🔍</span>
              <input 
                id="search"
                type="text" 
                placeholder="Kulcsszó, cég..." 
                className="sidebar-input" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </section>

          <section className="filter-section">
            <label>ÓRASZÁM</label>
            <div className="hours-range-display">
              {hoursRange[0]} - {hoursRange[1]} óra
            </div>
            <input 
              type="range" 
              min="1" 
              max="50" 
              value={hoursRange[1]}
              className="hours-slider"
              onChange={(e) => setHoursRange([1, parseInt(e.target.value)])}
            />
          </section>

          <section className="filter-section">
            <label>KATEGÓRIA</label>
            <div className="category-checkboxes">
              {["fizikai", "irodai", "szabadteri", "adminisztráció", "környezetvédelem", "idősgondozás", "szociális", "rendezvény", "állatvédelem", "marketing"].map(cat => (
                <label key={cat} className="checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={selectedCategories.includes(cat)}
                    onChange={() => handleCategoryChange(cat)}
                  />
                  {cat.charAt(0).toUpperCase() + cat.slice(1)} munka
                </label>
              ))}
            </div>
          </section>

          <section className="filter-section">
            <label htmlFor="location">HELYSZÍN</label>
            <div className="location-input-wrapper">
              <span className="location-pin-icon">📍</span>
              <input 
                id="location"
                type="text" 
                placeholder="Város..." 
                className="sidebar-input" 
                value={locationSearch}
                onChange={(e) => setLocationSearch(e.target.value)}
              />
            </div>
            <div className="quick-locations">
              <button className="location-tag-btn" onClick={() => setLocationSearch('Budapest')}>Budapest</button>
              <button className="location-tag-btn" onClick={() => setLocationSearch('Debrecen')}>Debrecen</button>
            </div>
          </section>
        </aside>

        <main className="munkak-main-content">
          <header className="main-content-header">
            <div>
              <h1 className="page-title">Elérhető lehetőségek</h1>
              <p className="page-subtitle">Találd meg a számodra legmegfelelőbb munkát és gyűjtsd az órákat.</p>
            </div>
          </header>

          <div className="active-filters-tags">
            <button className={`filter-tag-btn active`} onClick={clearFilters}>Minden</button>
            
            {locationSearch && (
              <button className="filter-tag-btn removable" onClick={() => setLocationSearch('')}>
                {locationSearch} ✕
              </button>
            )}
            
            {selectedCategories.map(cat => (
              <button key={cat} className="filter-tag-btn removable" onClick={() => handleCategoryChange(cat)}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)} ✕
              </button>
            ))}
            
            {(selectedCategories.length > 0 || locationSearch || searchTerm !== '' || hoursRange[1] < 50) && (
              <button className="filter-tag-btn text-link" onClick={clearFilters}>Szűrők törlése</button>
            )}
            
            <div className="sorting-dropdown">
              Rendezés: <strong>Legújabb elöl</strong> ▼
            </div>
          </div>

          <div className="munkak-grid">
            {loading ? (
               <div className="no-results-message">Munkák betöltése... ⏳</div>
            ) : filteredJobs.length > 0 ? (
              filteredJobs.map(job => (
                <div key={job.munka_id} className="munka-card-animation-wrapper">
                <div  className="munka-card">
                  <div className="card-image-wrapper">
                    <img src="https://www.hbsz.edu.hu/_next/image?url=https%3A%2F%2Fvas-horvath.cms.intezmeny.edir.hu%2Fuploads%2FRK_3b62a11035.jpg&w=128&q=75" alt={job.munka_nev} className="card-image" />
                    <div className="card-badge card-badge-hours">
                      ⏱️ {job.oraszam} óra
                    </div>
                    {job.oraszam > 20 && (
                      <div className="card-badge card-badge-status">
                        Hosszútávú
                      </div>
                    )}
                  </div>

                  <div className="card-content">
                    <span className="munka-category-badge">{job.kategoria || 'Általános'}</span>
                    <h3 className="munka-title">{job.munka_nev}</h3>
                    
                    {/* A BEHÚZOTT CÉGNÉV KIÍRÁSA */}
                    <p className="munka-company">{job.ceg?.cegnev || job.ceg?.Cegnev || 'Közösségi Partner'}</p>
                    
                    <p className="munka-description">{job.leiras}</p>

                    <div className="card-footer">
                      <span className="card-location">📍 {job.cim}</span>
                      <button onClick={() => handleDetails(job.munka_id)} className="lp-btn lp-btn-primary card-apply-btn">
                        Részletek
                      </button>
                    </div>
                  </div>
                </div>
                </div>
              ))
            ) : (
              <div className="no-results-message">
                Nincs a keresésnek megfelelő munka.
              </div>
            )}
          </div>
          
          {filteredJobs.length > 0 && (
            <div className="load-more-section">
              <button className="load-more-btn">További lehetőségek betöltése ▼</button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Munkak;