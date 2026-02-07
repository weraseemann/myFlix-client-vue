const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

function getToken() {
  return localStorage.getItem('token')
}

function authHeaders() {
  const token = getToken()
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
}

export async function getMovies() {
  const res = await fetch(`${API_BASE_URL}/movies`, { headers: authHeaders() })
  if (!res.ok) throw new Error(`Failed to load movies (HTTP ${res.status})`)
  return res.json()
}

export async function getMovieByTitle(title) {
  const res = await fetch(`${API_BASE_URL}/movies/${encodeURIComponent(title)}`, {
    headers: authHeaders(),
  })
  if (!res.ok) throw new Error(`Failed to load movie (HTTP ${res.status})`)
  return res.json()
}

export async function getUser(username) {
  const res = await fetch(`${API_BASE_URL}/users/${encodeURIComponent(username)}`, {
    headers: authHeaders(),
  })
  if (!res.ok) throw new Error(`Failed to load user (HTTP ${res.status})`)
  return res.json()
}

export async function addFavourite(username, movieId) {
  const res = await fetch(
    `${API_BASE_URL}/users/${encodeURIComponent(username)}/movies/favourites/${movieId}`,
    { method: 'POST', headers: authHeaders() },
  )
  if (!res.ok) throw new Error(`Failed to add favourite (HTTP ${res.status})`)
  return res.json()
}

export async function removeFavourite(username, movieId) {
  const res = await fetch(
    `${API_BASE_URL}/users/${encodeURIComponent(username)}/movies/favourites/${movieId}`,
    { method: 'DELETE', headers: authHeaders() },
  )
  if (!res.ok) throw new Error(`Failed to remove favourite (HTTP ${res.status})`)
  return res.json()
}
export async function updateUser(username, payload) {
  const res = await fetch(`${API_BASE_URL}/users/${encodeURIComponent(username)}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Failed to update user (HTTP ${res.status})`)
  return res.json()
}

export async function deleteUser(username) {
  const res = await fetch(`${API_BASE_URL}/users/${encodeURIComponent(username)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  })
  if (!res.ok) throw new Error(`Failed to delete user (HTTP ${res.status})`)
  return res.text()
}
