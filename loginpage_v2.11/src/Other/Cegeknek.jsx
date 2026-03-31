import React from 'react';
import Navbar from '../Vendég/Navbar';
import { useNavigate } from 'react-router-dom';

const Cegeknek = () => {
  const navigate = useNavigate();

  return (
    <div className="page-container">
      <Navbar />
      <div className="content-wrapper" style={{padding: '120px 20px', textAlign: 'center'}}>
        <h1>Partnereknek</h1>
        <p style={{fontSize: '1.2rem', color: '#666', maxWidth: '600px', margin: '20px auto'}}>
          Csatlakozzon cégként vagy szervezetként, és találja meg a leglelkesebb diákokat közösségi szolgálatra.
        </p>
        <div style={{marginTop: '40px'}}>
            <h2>Miért éri meg?</h2>
            <ul style={{listStyle: 'none', padding: 0, fontSize: '1.1rem', lineHeight: '2'}}>
                <li>✅ Adminisztrációmentes igazolás</li>
                <li>✅ Közvetlen kapcsolat az iskolákkal</li>
                <li>✅ CSR (Társadalmi felelősségvállalás)</li>
            </ul>
        </div>
        <button className="lp-btn lp-btn-primary" style={{marginTop: '30px'}} onClick={() => navigate('/login')}>
          Regisztráció Cégként
        </button>
      </div>
    </div>
  );
};

export default Cegeknek;