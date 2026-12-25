import { useState } from 'react';
import { extractApiErrorMessage } from '../api/httpErrors';

//връзване с общия адрес, и сглобяване на адреса с template literal
import { API_BASE_URL } from '../api/ApiConfig';
const API_URL = `${API_BASE_URL}/api/auth/login`;

//подаване на функция, която ще се дефинира в app.js / какво става след успешен вход?
export const LoginPage =({afterLogIn , onSwitchToRegister})=>
{
    //полета които ще се покажат, за вкарване на данни - state and setter func
    const[username,setUsername]=useState("")
    const[password,setPassword]=useState("")

    //states за следене на заявката, UI показ
    const[loading,setLoading]=useState(false)
    const[error,setError]=useState("")

    //функция която приема input на username и password - async, може да чака заявка http, но да не замръзява interface
    const handleInput = async(e) =>
    {
    const credentials={
    username: username.trim(), //маха излишните интервали 
    password};

    //опит за пращане на информацията към localhost 8080
    try{
        const res=await fetch(API_URL,{
            method:'POST',
            //пращаме json - казваме го
            headers:{'Content-Type': 'application/json'},
            //превръщаме в json file
            body: JSON.stringify(credentials),
        });


        //проверка дали отговора е успешен - 200 до 299
        if(!res.ok)
        {
            //съобщение за грешка
        const message = await extractApiErrorMessage(res);
        throw new Error(message);
        }

        //чакане response от AuthDto - полета
        const data = await res.json();

        //ако всичко е окей, ако има token, запиши го в браузър
        if(data?.token) localStorage.setItem('token', data.token)

       //връщане на информацията от backend - с токен, за да може да се предаде за промяна на интерфейс
       onLoginSuccess?.(data);

       //изчистваме паролата от паметта 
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
      //формата прихваща изпращането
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
  );

}