
//деклариране на mock token + истински
const TOKEN_STORAGE_KEY = 'token'; //истински
const MOCK_USER_STORAGE_KEY = 'mock_user';

//примерни потребители за превключване между страниците без backend
export const MOCK_USERS = {
  ADMIN: { id: 1, username: 'dev_admin', role: 'ADMIN' },
  EMPLOYEE: { id: 2, username: 'dev_employee', role: 'EMPLOYEE' },
  CLIENT: { id: 3, username: 'dev_client', role: 'CUSTOMER' },
};

//създаване на mock сесия - сглобява обекта, по подразбиране role customer
export function createMockSession(role = 'CUSTOMER') {
    //търсене на ключ с името на role - employee, admin, ako e null - ползване на резервният профил customer
  const user = MOCK_USERS[role] ?? MOCK_USERS.CUSTOMER;
  return {
    //изрично казване че няма bearer token
    token: null,
    //избраният mock profile
    user,
    //flag for app.jsx, components
    isMock: true,
  };
}

//активира mock сесията в браузъра, 
export function saveMockSession(role = 'CUSTOMER') {
//сглобява обекта 
  const session = createMockSession(role);
  //чисти стар реален токен
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  //записва само session user, не целият обект, под key, пазене при презареждане 
  localStorage.setItem(MOCK_USER_STORAGE_KEY, JSON.stringify(session.user));
  return session;
}

//възстановяване на mock потребител след refresh
export function getStoredMockUser() {
//чете ключа 
  const raw = localStorage.getItem(MOCK_USER_STORAGE_KEY);
  //ако няма записан потребител - 
  if (!raw) return null;

  //при повреден json
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

//нулиране на сесията, независимо с реален токен или не - при logout
export function clearAuthSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(MOCK_USER_STORAGE_KEY);
}


//функция за истински token  - за истинска връзка !!, в mock режим, празен обект
export function getAuthHeader() {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

