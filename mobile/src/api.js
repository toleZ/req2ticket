import { API_URL } from './config';

/* The only place that talks to the API: the URL, the token and how an error is read. The screens
   call apiGet / apiPost and, when one fails, show `error.message`. */

// The API answers in English. These are the messages someone can run into in this app.
const TRANSLATIONS = {
  'Wrong email or password.': 'Email o contraseña incorrectos.',
};

export function apiGet(path, token) {
  return send('GET', path, undefined, token);
}

export function apiPost(path, body) {
  return send('POST', path, body);
}

async function send(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // fetch only fails like this when nothing answered at all: the API is not running.
    throw new Error('No se pudo conectar con el API. ¿Está levantado?');
  }

  // An error without a JSON body (a 500 with an HTML page) leaves `data` as null.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.message;
    const error = new Error(TRANSLATIONS[message] ?? message ?? 'Algo salió mal. Probá de nuevo.');
    // A 401 with a token means the session expired: the screen logs out and the Login comes back.
    error.sessionExpired = response.status === 401 && Boolean(token);
    throw error;
  }

  return data;
}
