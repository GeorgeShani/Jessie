// A user as the server sees it. The hash never leaves the server.
export interface User {
  id: number;
  email: string;
  passwordHash: string;
}

export interface UserRepository {
  findByEmail(email: string): Promise<User | undefined>;
  // undefined when the email is already registered
  create(
    email: string,
    passwordHash: string,
  ): Promise<{ id: number; email: string } | undefined>;
}
