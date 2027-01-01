interface User {
  id: string;
}

export function asUser(input: object): User {
  return input as User;
}
