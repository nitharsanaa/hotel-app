import { HelmetProvider } from 'react-helmet-async';
import HotelForm from './components/HotelForm';
import DetailPage from './pages/DetailPage';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { store } from './store';
import ListPage from './pages/ListPage';
import './index.css';
createRoot(document.getElementById('root')).render(
  <HelmetProvider>
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ListPage />} />
          <Route path="/add" element={<HotelForm key="add" />} />
          <Route path="/edit/:id" element={<HotelForm key="edit" />} />
          <Route path="/hotels/:id" element={<DetailPage />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  </HelmetProvider>
);