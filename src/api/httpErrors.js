
//функция която визуализира каква грешка е станала ако response не е ok

export const getDefaultErrorByStatus = (status) => {
  switch (status) {
   case 400:
      return 'Invalid request data. Please check your input fields.';
    case 401:
      return 'Invalid credentials or missing authentication.';
    case 403:
      return 'You do not have permission to access this resource.';
    case 404:
      return 'Requested service was not found.';
    case 409:
      return 'A record with these details already exists.';
    case 429:
      return 'Too many requests. Please try again later.';
    default:
      return status >= 500
        ? 'Server error. Please try again.'
        : 'Request failed.';;
  }
};

//взима http response от fetch, и изкарва правлоното съобщение за грешка
export const extractApiErrorMessage = async (response) => 
{
  //чете суров текст-има грешки които пращат празен отговор
  const rawText = await response.text();
  let data = null;


  //ако има текст
  if (rawText) {
    try {
        //четене като json
      data = JSON.parse(rawText);
    } catch {
      //четене като празен низ
      data = rawText;
    }
  }

  //ако е върнат непразен текст,върни го
  if (typeof data === 'string' && data.trim()) {
    return data;
  }

  //очаква се message, error и detail да върнат undentified
  //ако се случи така извиква текст с грешка базирано на статуса
  return (
    data?.message ||
    data?.error ||
    data?.detail ||
    getDefaultErrorByStatus(response.status)
  );
};