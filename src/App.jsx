
import { useState } from 'react';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

//импорт на помощни функции
import {
  clearAuthSession,
  getStoredMockUser,
  saveMockSession,
} from './auth/MockAuth';

function App() {

  //булево състояние за сесията - lazy func, който проверява дали има token,
  //  при презареждане logged in само ако токена още го има
  //за оставяне на влизане след refresh mock user
  const [isLoggedIn, setIsLoggedIn] = useState(() =>   Boolean(localStorage.getItem('token')|| getStoredMockUser()));

  //показва LoginPage или RegisterPage - state 'login' or 'register'
  const [authMode, setAuthMode] = useState('login');

  //Вътре ще седи UserResponseDto при реален вход или mock user 
  const [currentUser, setCurrentUser] = useState(() => getStoredMockUser());


  //вика създаване на сесия, където се трие token ако го е имало
  //приемаме че сме logged, за да ни пусне в приложението
  const handleMockLogin = (role) => {
  const session = saveMockSession(role);
  setCurrentUser(session.user);
  setIsLoggedIn(true);
};

  //след успешен вход
  const handleLoginSuccess = (data) => {
  //проверка дали дата.user от login съществува
  if (data?.user) {
  //ако съществува, записва user в state current user
  setCurrentUser(data.user)}
  //приемаме че сме logged,за да няма празен екран
  setIsLoggedIn(true);
  };

  //при излизане, премахваме токен, и се връщаме в login state
  const handleLogout = () => {
    //изчиства сесията - mock_user deleted
    clearAuthSession();
    //изчистване на потребителя при изход
    setCurrentUser(null);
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
        //входен параметър на LoginPage, вика се създаване на сесия и приемаме че сме влезнали
        onMockLogin={handleMockLogin}
      />
    );
  }

  //ако вече сме влезнали
  return (
    <div>
      <h1>Влезнахте успешно!</h1>
      {/*показване на current user */}
      {currentUser && (
        <p>
          Потребител: <strong>{currentUser.username}</strong> | Роля:{' '}
          <strong>{currentUser.role}</strong>
        </p>
      )}
      {/*при изход - викаме функ която трие токена*/}
      <button type="button" onClick={handleLogout}>Изход</button>
    </div>
  );
}

export default App;