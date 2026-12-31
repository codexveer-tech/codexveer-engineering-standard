// Used only when env.authMode === "bearer". Cookie mode never calls this module.
export const tokens = {
  access: () => localStorage.getItem("accessToken"),
  refresh: () => localStorage.getItem("refreshToken"),
  setAccess: (token: string) => localStorage.setItem("accessToken", token),
  save: (response: { accessToken: string; refreshToken: string }) => {
    localStorage.setItem("accessToken", response.accessToken);
    localStorage.setItem("refreshToken", response.refreshToken);
  },
  clear: () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  },
};
