// Única puerta hacia el servidor. Devuelve { result } o { errors }, nunca lanza.

export async function api(method, path, body) {
  try {
    const res = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body && JSON.stringify(body),
    });
    const data = res.status === 204 ? null : await res.json();
    if (res.ok) return { result: data };
    return { errors: data?.errors ?? { general: 'El servidor tuvo un problema. Intenta de nuevo.' } };
  } catch {
    return { errors: { general: 'No hay conexión con el servidor. Revisa que esté encendido.' } };
  }
}
