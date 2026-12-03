import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { endSession } from '../store/session';
import { useAuthStore } from '../store/authStore';

/** Page frame: top bar with navigation and the logout button. */
export function Layout() {
  const user = useAuthStore((state) => state.user);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await endSession();
  };

  return (
    <>
      <header className="topbar">
        <span className="brand">
          <span className="ball" aria-hidden="true" />
          Pokédex
        </span>
        <nav className="nav">
          <NavLink to="/" end>
            Explore
          </NavLink>
          <NavLink to="/caught">My Pokémon</NavLink>
        </nav>
        <div className="session">
          <span className="who">{user?.username}</span>
          <button className="btn btn-ghost" onClick={handleLogout} disabled={loggingOut}>
            Log out
          </button>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
