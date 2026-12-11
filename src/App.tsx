import { useEffect, useState } from 'react';
import Landing from './components/Landing';
import BookingPage from './components/BookingPage';
import Dashboard from './components/Dashboard';

type Route = 'landing' | 'book' | 'dashboard';

function routeFromHash(): Route {
  const h = window.location.hash.replace('#/', '').replace('#', '');
  return h === 'book' || h === 'dashboard' ? h : 'landing';
}

export default function App() {
  const [route, setRoute] = useState<Route>(routeFromHash);

  useEffect(() => {
    const onHash = () => setRoute(routeFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  const go = (r: Route) => {
    window.location.hash = r;
    setRoute(r);
  };

  if (route === 'book') return <BookingPage onHome={() => go('landing')} />;
  if (route === 'dashboard') return <Dashboard onHome={() => go('landing')} />;
  return <Landing onEnter={() => go('dashboard')} />;
}
