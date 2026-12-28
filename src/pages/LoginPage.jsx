import { useState } from 'react';
import { extractApiErrorMessage } from '../api/httpErrors';

//връзване с общия адрес, и сглобяване на адреса с template literal
import { API_BASE_URL } from '../api/ApiConfig';
// /api/users/me валидира JWT токена и връща профила + ролите (UserResponseDTO)
const API_URL = `${API_BASE_URL}/api/users/me`;

const IS_DEV = import.meta.env.DEV; //Mock тест само в dev среда

//endpoint keykloak, където се POST заявка, за да получим acsess token
const KEYCLOAK_TOKEN_URL =
  'http://localhost:8080/realms/logistic-company-realm/protocol/openid-connect/token';
//връзката към React interface 
const KEYCLOAK_CLIENT_ID = 'logistic-frontend';





//подаване на функция, която ще се дефинира в app.js / какво става след успешен вход?
export const LoginPage =({onLoginSuccess , onSwitchToRegister , onMockLogin})=>
{
  //контролирани полета за формата и реалния Keycloak login
  const [username, setUsername] = useState(''); 
  const [password, setPassword] = useState(''); 

    //states за следене на заявката, UI показ
    const[loading,setLoading]=useState(false)
    const[error,setError]=useState("") 

    //функция която приема input на username и password - async, може да чака заявка http, но да не замръзява interface
    const handleInput = async(e) =>
    {
    e.preventDefault(); //да не презарежда формата
    setError('');
    
    const cleanUsername = username.trim();//маха интервалите около името
  if (!cleanUsername || !password) {//спира излишна заявка при празен вход
    setError('Въведете потребителско име и парола.');
    return;
  }

   setLoading(true);
 try{

   // Fetch пращане на  заявка до KeyCloak endpoint, за да разменим username i password с токен 
   //асинхронна http заявка 
    const res = await fetch(KEYCLOAK_TOKEN_URL, {
        method: 'POST',
        //очакваме данните в html форма 
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        //автоматично превръща обекта в низ
        body: new URLSearchParams({
          //казва на Keycloak да използва Resource Owner Password Credentials потока
          grant_type: 'password',
          //идентифицира React клиент в realm
          client_id: KEYCLOAK_CLIENT_ID,
          //username without spaces
          username: cleanUsername,
          //паролата от state
          password,
        }),
      });

      //проверка дали отговора е успешен - 200 до 299
        if(!res.ok)
        {
            //съобщение за грешка
        const message = await extractApiErrorMessage(res);
        throw new Error(message);
        }

      

      //json отговор от keykloak
      const tokenData = await res.json();
      //взима acsess_token ако го има в обект tokenData
      const token = tokenData?.access_token;
      if (token) {
        //пазене на реалният токен ако съществува 
        localStorage.setItem('token', token);
        //трие стар mock token ако има такъв
        localStorage.removeItem('mock_user');
      }

      //fallback обект, ако backend временно не връща обект user
      let user = { username: cleanUsername, role: 'CUSTOMER' };
      //ако има токен
      if (token) {
        //валидира токена пред Resource Server-а и иска текущия потребител/роли
        const meRes = await fetch(`${API_BASE_URL}/api/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        //заменя fallback обект с реалният, UserResponseDTO, при успешен отговор 200-299
        if (meRes.ok) user = await meRes.json();
      }

       //подаване на обект на app.jsx, за промяна на интерфейс 
       onLoginSuccess?.({ token, user });
       //махане на паролата от state
       setPassword('');

       } 
       //ако заявката не мине
       catch (err)
       {setError(err.message || 'Неуспешен вход. Опитайте отново.')}
       //спира зареждането независимо дали има грешка или не
       finally
     {setLoading(false);}
    }

    return (
      <div>
      {/*формата прихваща изпращането*/}
    <form onSubmit={handleInput} noValidate>
      <div>
        <label htmlFor="username">Username</label>
        {/*контролиран инпут, ст-ст от useState, промяна чрез onChange*/}
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="password">Парола</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          disabled={loading}
        />
      </div>

{/*условно рендериране ако има грешка - в параграф*/}
      {error && <p role="alert">{error}</p>}
{/*Сменя текста и се заключва при зареждане*/}
      <button type="submit" disabled={loading}>
        {loading ? 'Влизане...' : 'Log in!'}
      </button>

{/*бутон за регистриране, тип бутон за да не се задейства sbubmit на формата
При натискане да се отваря register page*/}
      <button type="button" onClick={onSwitchToRegister}>Register</button>
    </form>


{/*три бутона за бърз mock вход, режим разработка, превключване между роли
бутоните се показват само при npm run dev и когато onMockLogin e подадена от родителя*/}
  {IS_DEV && onMockLogin && (
        <div>
          <button type="button" onClick={() => onMockLogin('ADMIN')}>ADMIN</button>
          <button type="button" onClick={() => onMockLogin('EMPLOYEE')}>EMPLOYEE</button>
          <button type="button" onClick={() => onMockLogin('CUSTOMER')}>CUSTOMER</button>
        </div>
      )}
    </div>
  );
};