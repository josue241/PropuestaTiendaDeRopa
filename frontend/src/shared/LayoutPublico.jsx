import { Outlet } from 'react-router-dom';
import NavbarPublico from '../components/NavbarPublico';
import Footer from '../components/FooterPublico';

export default function LayoutPublico() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <NavbarPublico />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}