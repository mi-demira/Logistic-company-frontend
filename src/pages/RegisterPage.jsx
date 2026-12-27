
import { useState } from "react";
import { extractApiErrorMessage } from "../api/httpErrors";

export const RegisterPage = ({ onSwitchToLogin, onRegisterSuccess }) =>
{
//state за username, passowrd, confirm passowrd, i loading докато инфото се fetch към backend, error - визуализиране текст грешка
const [formData, setFormData] = useState({
  username: '',
  email: '',
  phoneNumber: '',
  password: '',
  ssn: '',
  firstName: '',
  lastName: '',
  birthDate: '',
});
//не се превръщат в json 
const [confirmPassword, setConfirmPassword] = useState('');
const [loading, setLoading] = useState(false);
const [error, setError] = useState('');

//функция която ще се вика при натискане на бутон "register"
const handleInput =(e)=>
{
    //target.e сочи html елемента които е предизвикал събитието - <input> - target name- email 
    //задейства се input на email при напис на буква
    const {name, value}=e.target
    setError("");
    //обновява само конкретното поле, копира старият обект чрез ...prev
    setFormData((prev) => ({ ...prev, [name]: value }));

}

//позволява await и fetch към бекенд - 
const handleSubmit =async(e)=>
{
    //спираме презареждането
    e.preventDefault();
    //маха предишно съобщение за грешка
    setError("");

    //почистване на интервали, освен при password
    const payload = {
      username: formData.username.trim(),
      email: formData.email.trim(),
      phoneNumber: formData.phoneNumber.trim(),
      password: formData.password,
      ssn: formData.ssn.trim(),
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      birthDate: formData.birthDate,
    };

    //ako някое поле не е попълнено, грешка съобщение
    if (
      !payload.username ||
      !payload.email ||
      !payload.phoneNumber ||
      !payload.password ||
      !payload.ssn ||
      !payload.firstName ||
      !payload.lastName ||
      !payload.birthDate
    ) {
      setError("Моля, попълни всички задължителни полета.");
      return;

      }
      //проверка дали паролите съвпадат, връща преди да се направи заявка към backend
      if (payload.password !== confirmPassword) {
      setError("Паролите не съвпадат.");
      return;
    }

    //състояние на зареждане
    setLoading(true);

    try {
        //изчакване на отговор от backend, създаване на нов ресурс
      const response = await fetch("http://localhost:8080/api/auth/register", {
        method: "POST",
        //json за десериализация
        headers: { "Content-Type": "application/json" },
        //json низ
        body: JSON.stringify(payload),
      });

      //проверка на http статус, грешен за всеки статус извън 201-299
      if (!response.ok) {
        //опит за прочитане на грешката, асинхронно
        const message = await extractApiErrorMessage(response);
        throw new Error(message);
      }
    //нулиране на формата
    setFormData({
      username: "",
      email: "",
      phoneNumber: "",
      password: "",
      ssn: "",
      firstName: "",
      lastName: "",
      birthDate: "",
    });
    setConfirmPassword("");

    //известяване на app.jsx (родител), че регистрацията е минала (?. - извикване само ако е дадено като prop)
    onRegisterSuccess?.();
  } catch (err) {
    //обработка при грешка 
    setError(err?.message || "Възникна грешка при връзката със сървъра.");
  }
  //И при успех, и при грешка, зареждането приключва - отключване на бутони и полета
   finally {
    setLoading(false);
  }

}

return (
  /*form - no validate спира браузър валидацията */
    <form onSubmit={handleInput} noValidate>
      <div>
        <label htmlFor="username">Username</label>
        {/*контролиране компонент управляван изцяло от state*/}
        <input
         /*уникален индентификатор за DOM, връзва се с label, клик отгоре, фокусира полето*/
          id="username"
          /*ключ за handleInput, да знае handleInput кое поле се попълва */
          name="username"
          type="text"
          /*чете какво пише в useState formData, и го визуализира в DOM*/
          value={formData.username}
          /*при всяка промяна, вика общ handler func*/
          onChange={handleInput}
          /*за запазване на username and password browser managment*/
          autoComplete="username"
          /*блокира полето, докато fetch се изпълнява, да няма промяна на данниите междувременно*/
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="email">Имейл</label>
        <input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleInput}
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="phoneNumber">Телефон</label>
        <input
          id="phoneNumber"
          name="phoneNumber"
          type="tel"
          value={formData.phoneNumber}
          onChange={handleInput}
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="firstName">Име</label>
        <input
          id="firstName"
          name="firstName"
          type="text"
          value={formData.firstName}
          onChange={handleInput}
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="lastName">Фамилия</label>
        <input
          id="lastName"
          name="lastName"
          type="text"
          value={formData.lastName}
          onChange={handleInput}
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="ssn">ЕГН / SSN</label>
        <input
          id="ssn"
          name="ssn"
          type="text"
          value={formData.ssn}
          onChange={handleInput}
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="birthDate">Дата на раждане</label>
        <input
          id="birthDate"
          name="birthDate"
          /*формат mm/dd/yyyy*/
          type="date"
          value={formData.birthDate}
          onChange={handleInput}
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="password">Парола</label>
        <input
          id="password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleInput}
          /*само при username и password*/
          autoComplete="new-password"
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="confirmPassword">Повтори паролата</label>
        <input
        /*връзка към label*/
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          /*чете самостоятелният state*/
          value={confirmPassword}
          /*при писане, изтрива старата грешка */
          onChange={(e) => {
            setError("");
            setConfirmPassword(e.target.value);
          }}
          autoComplete="new-password"
          disabled={loading}
        />
      </div>

      {/*условно рендериране на текст за грешка, само когато има такава*/}
      {error && <p role="alert">{error}</p>}

      {/*пращане на към handleInput, докато се случва, бутона се заключва и пише регистриране...*/}
      <button type="submit" disabled={loading}>
        {loading ? "Регистриране..." : "Register"}
      </button> 

      {/*бутон за връщане към login page, изрично тип бутон, за да не пуска handleSubmit, вика функция
      от родител App и се изпълнява */}
      <button type="button" onClick={onSwitchToLogin} disabled={loading}>
        Back to Login
      </button>
    </form>
  );
}
