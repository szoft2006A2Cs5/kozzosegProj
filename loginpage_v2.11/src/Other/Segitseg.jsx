import { useState, useEffect } from 'react';
import React from 'react';
import Navbar from '../Vendég/Navbar';
import NavbarStudent from '../Diák/NavbarStudent';

const Segitseg = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
      setUserType(localStorage.getItem('userType'));
    }
  }, []);

  return (
    <div className="page-container">
      {isLoggedIn && userType === 'diak' ? <NavbarStudent /> : <Navbar />}
      <div className="content-wrapper" style={{padding: '120px 20px', maxWidth: '800px', margin: '0 auto'}}>
        <h1>Gyakori Kérdések (GYIK)</h1>
        
        <div style={{marginTop: '30px'}}>
            <details style={{marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px'}}>
                <summary style={{fontWeight: 'bold', cursor: 'pointer'}}>Hogyan igazolják le az óráimat?</summary>
                <p style={{marginTop: '10px', color: '#555'}}>A munka végeztével a cég egy pdf igazolást generál, amit a rendszeren belül elérhetővé tesz.</p>
            </details>

            <details style={{marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px'}}>
                <summary style={{fontWeight: 'bold', cursor: 'pointer'}}>Mennyibe kerül a regisztráció?</summary>
                <p style={{marginTop: '10px', color: '#555'}}>A rendszer használata diákoknak és iskoláknak teljesen ingyenes.</p>
            </details>

            <details style={{marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px'}}>
                <summary style={{fontWeight: 'bold', cursor: 'pointer'}}>Mit tegyek ha elfelejtettem a jelszavam?</summary>
                <p style={{marginTop: '10px', color: '#555'}}>A bejelentkezés oldalon kattints az "Elfelejtett jelszó" linkre.</p>
            </details>
        </div>

        <div style={{marginTop: '50px', background: '#f9f9f9', padding: '30px', borderRadius: '10px'}}>
            <h3>Nem találtad meg a választ?</h3>
            <p>Írj nekünk az <a href="mailto:support@otvenora.hu">support@otvenora.hu</a> címre.</p>
        </div>
      </div>
    </div>
  );
};

export default Segitseg;