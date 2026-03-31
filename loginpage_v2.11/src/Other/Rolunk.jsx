import React from 'react';
import Navbar from '../Vendég/Navbar.jsx';

const Rolunk = () => {
  return (
    <div className="page-container">
      <Navbar />
      <div className="content-wrapper" style={{padding: '120px 20px', maxWidth: '800px', margin: '0 auto'}}>
        <h1>Rólunk</h1>
        <p style={{fontSize: '1.1rem', lineHeight: '1.6', color: '#444'}}>
          Az "Ötven Óra" projekt célja, hogy digitalizálja és egyszerűsítse a kötelező iskolai közösségi szolgálat adminisztrációját.
        </p>
        <p style={{fontSize: '1.1rem', lineHeight: '1.6', color: '#444', marginTop: '20px'}}>
          Hiszünk abban, hogy a közösségi munka nem csak egy kötelezettség, hanem lehetőség a tapasztalatszerzésre és a kapcsolatépítésre. Rendszerünk összeköti a diákokat, az iskolákat és a fogadó szervezeteket.
        </p>
      </div>
    </div>
  );
};

export default Rolunk;