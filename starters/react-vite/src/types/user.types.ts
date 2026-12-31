export type User = {
  id: string;
  email: string;
  name: string;
  role: "admin" | "user" | "manager";
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type CookieLoginResponse = { user: User };

export type BearerLoginResponse = {
  user: User;
  accessToken: string;
  refreshToken: string;
};

export type LoginResponse = CookieLoginResponse | BearerLoginResponse;

export type AuthSession = { user: User } | null;
