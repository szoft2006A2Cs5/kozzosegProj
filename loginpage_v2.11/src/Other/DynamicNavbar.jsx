import React from 'react';
import Navbar from '../Vendég/Navbar'; // A sima vendég navbar
import NavbarStudent from '../Diák/NavbarStudent'; // A diák navbar
import NavbarCompany from '../Cég/NavbarCompany'; // Az új céges navbar

export default function DynamicNavbar() {
  const token = localStorage.getItem('token');
  const userType = localStorage.getItem('userType');

  // Ha nincs token (nincs bejelentkezve), akkor a sima vendég Navbart mutatjuk
  if (!token) {
    return <Navbar />;
  }

  // Ha be van jelentkezve, megnézzük a típusát
  if (userType === 'ceg') {
    return <NavbarCompany />;
  } else if (userType === 'diak') {
    return <NavbarStudent />;
  }

  // Biztonsági tartalék, ha valami elcsúszik, marad a sima
  return <Navbar />;
}