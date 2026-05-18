const api = "https://69ffe29d2b7ab349602ff280.mockapi.io/users";

export type User = {
  id: string;
  fullName: string;
  age: number;
  avatar: string;
  company: string;
  status: boolean;
};

export async function getUsers(): Promise<User[]> {
  const res = await fetch(api);
  return res.json();
}

export async function addUser(data: {
  fullName: string;
  age: number;
  company: string;
}): Promise<User> {
  const res = await fetch(api, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, status: false }),
  });
  return res.json();
}

export async function editUser(
  id: string,
  data: { fullName: string; age: number; company: string }
): Promise<User> {
  const res = await fetch(`${api}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function toggleUser(
  id: string,
  status: boolean
): Promise<User> {
  const res = await fetch(`${api}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  return res.json();
}

export async function deleteUser(id: string): Promise<void> {
  await fetch(`${api}/${id}`, { method: "DELETE" });
}
