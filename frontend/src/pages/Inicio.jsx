// src/pages/Inicio.jsx
import { useAuth } from '../context/AuthContext';
import InicioAdmin from './InicioAdmin';
import InicioVendedor from './InicioVendedor';

export default function Inicio() {
  const { esAdmin } = useAuth();
  return esAdmin ? <InicioAdmin /> : <InicioVendedor />;
}