
import { useState } from "react";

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
}
