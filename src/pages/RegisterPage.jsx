
import { useEffect, useState } from "react";
import { extractApiErrorMessage } from "../api/httpErrors";
import { API_BASE_URL } from "../api/ApiConfig";

const MOCK_REGISTER = true; //false, когато тестване с backend

//начален state
const INITIAL_FORM_DATA = {
  username: "",
  email: "",
  phoneNumber: "",
  password: "",
  confirmPassword: "", //payload за RegisterRequestDTO
  ssn: "",
  firstName: "",
  lastName: "",
  birthDate: "",
  regionId: "", 
};

//mock избори, за тестове
const FALLBACK_REGIONS = [
  { id: 1, name: "BG", legalAge: 18 },
  { id: 2, name: "EU", legalAge: 18 },
];

export const RegisterPage = ({ onSwitchToLogin, onRegisterSuccess }) =>
{
  //съхраняване на всички полета от формата в един обект, обновяване с общ handleInput
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  //пази масива с региони върнати от GET /api/regions
  const [regions, setRegions] = useState([]);
  //заключване на списъка докато не е готов, показва статус на зареждане
  const [regionsLoading, setRegionsLoading] = useState(true);

//следи дали post заявката тече още
const [loading, setLoading] = useState(false);
//държи текстови съобщения за грешка
const [error, setError] = useState('');


//при първо отваряне на RegisterPage, изтегляне на регионите от backend
//пуска се само при монтиране на компонента
useEffect(() => {
  //флаг за следене, предпазва от обновяване на стате на размонтиран елемент
  let active = true;

  //useEffects не може директно да е async - вътрешна асинхронна функция за извличане на региони
  const loadRegions = async () => {
    try {
      //get заявка към общ базов url
      const res = await fetch(`${API_BASE_URL}/api/regions`);
      //при хваната http грешка 
      if (!res.ok) throw new Error("Неуспешно зареждане на регионите.");

      //тялото на отговора в json
      const data = await res.json();
      //ако е напусната страницата междувременно, спираме тук
      if (!active) return;

      //гаранция че работим с масив, независимо какво върне backend
      const list = Array.isArray(data) ? data : [];
      //запис на регионите
      setRegions(list);
      //ако в листа има записи
      if (list.length > 0) {
        //обновява form data, запазва всички стари полета старите, освен региона
        setFormData((prev) => ({
          ...prev,
          //текуща ст-ност на избран регион, ако го няма, idto на първи даден регион в list -> в string за <select>
          regionId: prev.regionId || String(list[0].id),
        }));
      }
    } catch (err) {
      //проверява дали компонента още е активен и показва грешка
      if (active) {
        setRegions(FALLBACK_REGIONS);
        setFormData((prev) => ({
          ...prev,
          regionId: prev.regionId || String(FALLBACK_REGIONS[0].id),
        }));
        setError(err?.message || "Проблем при зареждане на регионите.");
      }
      //винаги, ако е активен компонента, в края се изключва състоянието на зареждане
    } finally {
      if (active) setRegionsLoading(false);
    }
  };

  //стартиране на функция
  loadRegions();
  //clean up func, вика се при размонтиране на компонента (пример, пренасочване към back to login)
  //при късен отговор, не пипа state
  return () => {
    active = false;
  };
}, []); //край на useEffect 



//функция която се вика всеки път при писане промяна в <input>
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
      confirmPassword: formData.confirmPassword,
      ssn: formData.ssn.trim(),
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      birthDate: formData.birthDate,
      //ако има избрана ст-ност, взима я, ако не null
      regionId: formData.regionId ? Number(formData.regionId) : null, //string -> Long, за да отговаря на RegisterRequestDto
    };

    //ako някое поле не е попълнено, грешка съобщение
    if (
      !payload.username ||
      !payload.email ||
      !payload.phoneNumber ||
      !payload.password ||
      !payload.confirmPassword ||
      !payload.ssn ||
      !payload.firstName ||
      !payload.lastName ||
      !payload.birthDate ||
      !payload.regionId
    ) {
      setError("Моля, попълни всички задължителни полета.");
      return;

      }
      //проверка дали паролите съвпадат, връща преди да се направи заявка към backend
      if (payload.password !== payload.confirmPassword) {
      setError("Паролите не съвпадат.");
      return;
    }

    //симулация на успешна регистрация - проверка дали е в такъв режим
    if (MOCK_REGISTER)
      //нулиране на формата, като запазва само предишни избран регион
 {setFormData((prev) => ({
    ...INITIAL_FORM_DATA,
    regionId: prev.regionId,
  }));
  //извиква функцията от родителски компонент, и приема че user е succsesufully registered, предава username
  onRegisterSuccess?.({ username: payload.username });
  //прекратяваме hendle submit
  return;}

    //състояние на зареждане
    setLoading(true);

    try {
        //изчакване на отговор от backend, създаване на нов ресурс
      const response = await fetch(`${API_BASE_URL}/api/customers/register`, {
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
    
      // нулиране на формата, като пазим избрания регион
      setFormData((prev) => ({
        //копиране на данните от initial state
        ...INITIAL_FORM_DATA,
        //запазваме само минал state регион
        regionId: prev.regionId,
      }));

    //известяване на родителският компонент (app.jsx), че регистрацията е минала успешно
   onRegisterSuccess?.({ username: payload.username });
    } catch (err) {
      setError(err?.message || "Възникна грешка при връзката със сървъра.");
      //изпълнява се винаги накрая, отключване на полета и 
    } finally {
      setLoading(false);
    }
  };
  //комбиниран Flag, true докато се зареждат регионите или тече регистрацията към post 
  const isBusy = loading || regionsLoading;



return (
  /*form - no validate спира браузър валидацията */
    <form onSubmit={handleSubmit} noValidate>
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
          disabled={isBusy}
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
          disabled={isBusy}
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
          disabled={isBusy}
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
          disabled={isBusy}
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
         disabled={isBusy}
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
          disabled={isBusy}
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
          disabled={isBusy}
        />
      </div>

      <div> {/*падащо меню с региони*/}
        <label htmlFor="regionId">Регион</label>
        <select
         /*същ ключ като label, при click върху label, показва списъка*/
          id="regionId"
          //кое поле да поднови
          name="regionId"
          //прави го контролиран компонент, ст-ност в DOM винаги следва id ред
          value={formData.regionId}
          onChange={handleInput}
          disabled={isBusy}
        >
          {/*placeholder option*/}
          <option value="">
            {/*условно рендериране на текст*/}
            {regionsLoading ? "Зареждане на региони..." : "Избери регион"}
          </option>
          {/*всеки обект от масив regions - превръщане в option*/}
          {regions.map((region) => (
            //уникален ключ за следене ред на рендериране и ст-ст която ще отиде в handle input, текущо избраната ст-ност  
            <option key={region.id} value={region.id}>
              {region.name} (мин. възраст: {region.legalAge})
            </option>
          ))}
        </select>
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
          disabled={isBusy}
        />
      </div>

      <div>
        <label htmlFor="confirmPassword">Повтори паролата</label>
        <input
        /*връзка към label*/
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          value={formData.confirmPassword}
          onChange={handleInput}
          disabled={isBusy}
        />
      </div>

      {/*условно рендериране на текст за грешка, само когато има такава*/}
      {error && <p role="alert">{error}</p>}

      {/*пращане на към handleInput, докато се случва, бутона се заключва и пише регистриране...*/}
      <button type="submit" disabled={isBusy}>
        {loading ? "Регистриране..." : "Register"}
      </button> 

      {/*бутон за връщане към login page, изрично тип бутон, за да не пуска handleSubmit, вика функция
      от родител App и се изпълнява */}
      <button type="button" onClick={onSwitchToLogin} disabled={isBusy}>
        Back to Login
      </button>
    </form>
  );
}
