import { BrowserRouter, Routes, Route } from 'react-router-dom';
import BottomNav from './components/BottomNav';
import StockPage from './pages/StockPage';
import EntreePage from './pages/EntreePage';
import SortiePage from './pages/SortiePage';
import InventairePage from './pages/InventairePage';
import ParametresPage from './pages/ParametresPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StockPage />} />
        <Route path="/entree" element={<EntreePage />} />
        <Route path="/sortie" element={<SortiePage />} />
        <Route path="/inventaire" element={<InventairePage />} />
        <Route path="/parametres" element={<ParametresPage />} />
      </Routes>
      <BottomNav />
    </BrowserRouter>
  );
}
