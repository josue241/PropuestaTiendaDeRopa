import { Outlet } from 'react-router-dom';
import { NavGestion } from '../../components/NavGestion';


export default function LayoutPrivado() {
  return (
    <div className="d-flex flex-column flex-md-row min-vh-100">
      <NavGestion />
      <main className="flex-grow-1 p-3 p-md-4 bg-light overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
