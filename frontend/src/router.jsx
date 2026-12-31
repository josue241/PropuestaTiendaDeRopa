import { createBrowserRouter } from 'react-router-dom';

import  LayoutPublico  from './shared/LayoutPublico';
import HomePage from './pages/HomePage';
import CatalogoPage from './pages/CatalogoPage';
import CarritoPage from './pages/CarritoPage';

export const router = createBrowserRouter([
     // ---------- Vista pública: Navbar + <Outlet /> + Footer ----------
{
  path: '/',
  element: <LayoutPublico />,
  children: [
      {index: true, element: <HomePage />},
      {path: '/catalogo', element: <CatalogoPage />},
      {path: '/carrito', element: <CarritoPage />}
  ]
},
 


]);










