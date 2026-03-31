import { useState } from "react";
import axios from "axios";
import "./Login.css";

// Ellenőrizd a portot a Visual Studio-ban futó backendnél!
const API_URL = "https://localhost:7259/api"; 

export default function Login() {
  const [userType, setUserType] = useState("diak");
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: "", 
    password: "", 
    fullName: "", 
    phone: "", 
    school: "",
    companyName: "",
    taxNumber: "",
    address: ""
  });

  const formatTaxNumber = (val) => {
    const nums = val.replace(/\D/g, "");
    const trimmed = nums.substring(0, 11);
    if (trimmed.length <= 8) return trimmed;
    if (trimmed.length <= 9) return `${trimmed.slice(0, 8)}-${trimmed.slice(8)}`;
    return `${trimmed.slice(0, 8)}-${trimmed.slice(8, 9)}-${trimmed.slice(9, 11)}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let finalValue = value;

    if (name === "phone") {
      finalValue = value.replace(/\D/g, "").slice(0, 12);
    } else if (name === "taxNumber") {
      finalValue = formatTaxNumber(value);
    }

    setFormData(prev => ({
      ...prev,
      [name]: finalValue
    }));
  };

  const goToLandingPage = () => {
    window.location.href = "/"; 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (isLogin) {
        // --- BEJELENTKEZÉS VÉGREHAJTÁSA ---
        const response = await axios.post(`${API_URL}/Auth/login`, {
          email: formData.email,
          jelszo: formData.password,
        });

        // 1. Kiderítjük, mit mondott a backend (Ő A FŐNÖK)
        const kapottTipus = response.data.userType; 
        
        if (!kapottTipus) {
           console.error("VIGYÁZAT: A backend nem küldte el, hogy ez cég vagy diák!");
           alert("Hiba: A szerver nem küldte el a jogosultságot!");
           return; // Megállítjuk, ha nincs típus
        }

        // 2. Mentjük a tokent és a JÓ jogosultságot
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("userType", kapottTipus); 
        
        // 3. Mentjük az ID-t a kapott típus alapján
        const userId = kapottTipus === "diak" ? response.data.diakId : response.data.ceg_id;
        if (userId) localStorage.setItem("userId", userId);

        // 4. Mentjük a nevet (Diáknál 'nev', Cégnél 'cegnev' jön a backendtől ideális esetben)
        const userNameToSave = response.data.nev || response.data.cegnev || formData.email.split('@')[0];
        localStorage.setItem("userName", userNameToSave);

        // Átirányítás a főoldalra
        window.location.href = "/";

      } else {
        // --- REGISZTRÁCIÓ ---
        const endpoint = userType === "diak" ? "Diak" : "Ceg"; 
        
        const payload = userType === "diak" 
          ? {
              nev: formData.fullName,
              email: formData.email,
              jelszo: formData.password,
              iskola: formData.school,
              telefonszam: formData.phone
            }
          : {
              cegnev: formData.companyName,
              ceg_email: formData.email,
              cim: formData.address,
              adoszam: formData.taxNumber,
              telefonszam: formData.phone,
              jelszo: formData.password
            };

        const response = await axios.post(`${API_URL}/${endpoint}`, payload);
        alert("Sikeres regisztráció! Kérlek, jelentkezz be.");
        
        // Regisztrációkor is megjegyezzük a nevét
        const registeredName = userType === "diak" ? formData.fullName : formData.companyName;
        localStorage.setItem("userName", registeredName);

        setIsLogin(true); // Visszaváltunk bejelentkezés nézetre
      }
    } catch (error) {
      console.error("Szerver hiba:", error.response?.data);
      const errorMsg = error.response?.data?.message || error.response?.data || "Hiba a szerverrel!";
      
      if (error.response?.data?.messages) {
        alert(error.response.data.messages.join("\n"));
      } else {
        alert(errorMsg);
      }
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-header-fixed">
          <header className="brand" onClick={goToLandingPage} style={{ cursor: "pointer" }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            <h1>Ötven Óra</h1>
          </header>

          <nav className="auth-toggle">
            <button className={isLogin ? "active" : ""} onClick={() => setIsLogin(true)}>Bejelentkezés</button>
            <button className={!isLogin ? "active" : ""} onClick={() => setIsLogin(false)}>Regisztráció</button>
          </nav>

          <h2>{isLogin ? "Üdvözlünk újra!" : "Hozd létre a fiókod"}</h2>

          <p className="description">
            {isLogin 
              ? "Csatlakozz a közösséghez és gyűjtsd az óráidat." 
              : (userType === "diak" 
                  ? "Csatlakozz a közösséghez és gyűjtsd az óráidat." 
                  : "Közvetítsd az aktív munkákat, könnyen és gyorsan.")
            }
          </p>

          {!isLogin && (
            <div className="user-type-toggle">
              <button 
                type="button"
                className={userType === "diak" ? "type-btn active" : "type-btn"}
                onClick={() => setUserType("diak")}
              >
                Regisztrálás Diákként
              </button>
              <button 
                type="button"
                className={userType === "ceg" ? "type-btn active" : "type-btn"}
                onClick={() => setUserType("ceg")}
              >
                Regisztrálás Cégként
              </button>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="login-form-scrollable">
          {!isLogin && userType === "diak" && (
            <>
              <Field label="Teljes név" name="fullName" placeholder="Példa Péter" value={formData.fullName} onChange={handleChange} required={true} />
              <Field label="Telefonszám (opcionális)" name="phone" placeholder="06304568423" value={formData.phone} onChange={handleChange} required={false} />
              <Field label="Iskola (opcionális)" name="school" placeholder="Az Élet Iskolája" value={formData.school} onChange={handleChange} required={false} />
            </>
          )}

          {!isLogin && userType === "ceg" && (
            <>
              <Field label="Cégnév" name="companyName" placeholder="Példa Kft." value={formData.companyName} onChange={handleChange} required={true} />
              <Field label="Adószám" name="taxNumber" placeholder="12345678-1-11" value={formData.taxNumber} onChange={handleChange} required={true} />
              <Field label="Székhely" name="address" placeholder="Budapest, Fő utca 1." value={formData.address} onChange={handleChange} required={true} />
              <Field label="Telefonszám" name="phone" placeholder="06304568423" value={formData.phone} onChange={handleChange} required={true} />
            </>
          )}

          <Field label="E-mail" name="email" type="email" placeholder="pelda@gmail.com" value={formData.email} onChange={handleChange} required={true} />
          <Field label="Jelszó" name="password" type="password" value={formData.password} onChange={handleChange} required={true} showCriteria={!isLogin} />

          <button className="submit-btn">{isLogin ? "Belépés →" : "Regisztráció →"}</button>
        </form>

        <div className="login-footer-fixed">
          <div className="separator"><span>Vagy</span></div>
          <div className="social-grid">
            {/* Közösségi gombok meghagyva... */}
            <button type="button" className="social-item">Google</button>
            <button type="button" className="social-item">Facebook</button>
          </div>
          <p className="bottom-text">
            {isLogin ? "Nincs még fiókod?" : "Már van fiókod?"} 
            <button type="button" onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? "Regisztrálj ingyen" : "Jelentkezz be"}
            </button>
          </p>
        </div>
      </section>

      <aside className="login-visual">
        <div className="visual-content">
          <span className="tag">1,500+ önkéntes</span>
          <h2>Építsünk együtt egy jobb jövőt.</h2>
        </div>
      </aside>
    </main>
  );
}

const Field = ({ label, name, value, required, type, showCriteria, ...props }) => {
  const isEmpty = !value || value.trim() === "";
  const isPassword = type === "password";
  const criteria = [
    { label: "Legalább 8 karakter", met: value.length >= 8 },
    { label: "Kis- és nagybetű", met: /[a-z]/.test(value) && /[A-Z]/.test(value) },
    { label: "Legalább egy szám", met: /\d/.test(value) },
    { label: "Speciális karakter (@#$!%*?&_-)", met: /[!@#$%^&*(),.?":{}|<>_-]/.test(value) }
  ];

  const isAllCriteriaMet = criteria.every(c => c.met);
  const isEmail = type === "email";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isValidEmail = emailRegex.test(value);
  const isTaxNumber = name === "taxNumber";
  const taxRegex = /^\d{8}-\d{1}-\d{2}$/;
  const isValidTax = taxRegex.test(value);

  let dotColor = "lightgray"; 

  if (required) {
    if (isPassword) {
      if (showCriteria) {
        dotColor = !isEmpty && isAllCriteriaMet ? "green" : "red";
      } else {
        dotColor = isEmpty ? "lightgray" : "green";
      }
    } else if (isEmail) {
      dotColor = !isEmpty && isValidEmail ? "green" : "red";
    } else if (isTaxNumber) {
      dotColor = !isEmpty && isValidTax ? "green" : "red";
    } else {
      dotColor = !isEmpty ? "green" : "red";
    }
  } else {
    dotColor = isEmpty ? "lightgray" : "green";
  }

  return (
    <div className="input-field" style={{ marginBottom: "15px" }}>
      <label style={{ display: "flex", alignItems: "center", gap: "5px", marginBottom: "5px" }}>
        {label}
        {(!isPassword || showCriteria) && (
          <span 
            style={{ 
              width: "8px", 
              height: "8px", 
              borderRadius: "50%", 
              backgroundColor: dotColor,
              display: "inline-block",
              transition: "all 0.3s ease"
            }} 
          />
        )}
      </label>
      
      <input name={name} value={value} type={type} required={required} {...props} />

      {isPassword && showCriteria && !isAllCriteriaMet && (
        <div style={{ marginTop: "8px", fontSize: "11px", color: "#666" }}>
          <p style={{ margin: "0 0 5px 0", fontWeight: "bold" }}>Hiányzó feltételek:</p>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {criteria.map((c, index) => (
              !c.met && <li key={index} style={{ color: "#d9534f" }}>• {c.label}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};