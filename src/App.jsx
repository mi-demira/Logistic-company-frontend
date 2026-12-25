
import { use, useState } from 'react';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

function App() {

  //булево състояние за сесията - lazy func, който проверява дали има token, при презареждане logged in само ако токена още го има
  const [isLoggedIn, setIsLoggedIn] = useState(() =>   Boolean(localStorage.getItem('token')));

  //показва LoginPage или RegisterPage - state 'login' or 'register'
  const [authMode, setAuthMode] = useState('login');

  //след успешен вход
  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
  };

  //при излизане, премахваме токен, и се връщаме в login state
  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setAuthMode('login');
  };

  //ако user не е logged in
  if (!isLoggedIn)
     {
      //и сме в state register
    if (authMode === 'register') 
      {
        //рендерираме register page
      return (
        <RegisterPage
        //при подаване на дадената функция, промяна на режим-отиване на login page 
        //ръчно връщане в loginpage
          onSwitchToLogin={() => setAuthMode('login')}
          //след успешно регистриране
          onRegisterSuccess={() => setAuthMode('login')}
        />
      );
    }

    //когато не е lognat user и не сме в state 'register' - по подразбиране
    return (
      <LoginPage
        //след успешен вход - промяна isLoggedIn
        onLoginSuccess={handleLoginSuccess}
        //избор за register 
        onSwitchToRegister={() => setAuthMode('register')}
      />
    );
  }

  //ако вече сме влезнали
  return (
    <div>
      <h1>Влезнахте успешно!</h1>
      {/*при изход - викаме функ която трие токена*/}
      <button type="button" onClick={handleLogout}>Изход</button>
    </div>
  );
}

export default App;