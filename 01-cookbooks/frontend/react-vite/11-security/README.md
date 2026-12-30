# Frontend Security

The frontend is untrusted. It is not the authority for identity, permissions or business rules.

Review XSS and unsafe HTML, CSP and third-party scripts, CSRF assumptions for cookie sessions, OAuth/OIDC and PKCE where appropriate, token and sensitive-data storage, secrets in source maps/build output/environment, dependency supply-chain exposure, file uploads, redirects, logout and shared-device behavior.

Never expose secrets through Vite VITE_ variables. The backend must enforce authorization even when the UI hides controls.
