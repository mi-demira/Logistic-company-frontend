
import { useState } from 'react';
import { LoginPage } from './pages/LoginPage';

export function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(localStorage.getItem('token')));

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div>
      <h1>Влязла си успешно!</h1>
      <button onClick={handleLogout}>Изход</button>
    </div>
  );
}
export default App;