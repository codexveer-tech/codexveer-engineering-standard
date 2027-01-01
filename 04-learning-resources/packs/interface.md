# Learning pack: Interface

Rules come from [ADR-0002](../../03-architecture-decisions/0002-frontend-architecture.md) and the [architecture guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md). This page only helps you learn them.

**Last verified:** 2027-01-01. **Written for:** Tailwind CSS 4.3, shadcn/ui with Radix, as pinned in the [starter](../../starters/react-vite/package.json).

## Tailwind CSS

- **Official documentation:** [Tailwind with Vite](https://tailwindcss.com/docs/installation/using-vite)
- **Releases and migration:** [Upgrade guide](https://tailwindcss.com/docs/upgrade-guide)
- **Go deeper:** [An Interactive Guide to Flexbox](https://www.joshwcomeau.com/css/interactive-guide-to-flexbox/), Josh W. Comeau
- **Practitioner article:** The same article; it explains the CSS that the utility classes produce.
- **Video:** [Tailwind Connect 2023 keynote](https://www.youtube.com/watch?v=CLkxRnRQtDE), Tailwind Labs. Announces the ideas behind version 4; use the upgrade guide for current syntax.
- **Exercise:** Change the primary colour in one place.
- **You are done when:** Every button follows, with readable contrast.
- **Reference:** [Global styles](../../starters/react-vite/src/assets/styles/globals.css)

## shadcn/ui and Radix

- **Official documentation:** [Radix Primitives](https://www.radix-ui.com/primitives/docs/overview/introduction) and [shadcn/ui](https://ui.shadcn.com/docs)
- **Releases and migration:** [shadcn/ui changelog](https://ui.shadcn.com/docs/changelog)
- **Go deeper:** Section 9 of the [architecture guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md).
- **Practitioner article:** Not chosen yet.
- **Video:** [What is Radix UI?](https://www.youtube.com/watch?v=1JnwJBtg4VA), Sam Selikoff
- **Exercise:** Use the button as a link with `asChild`.
- **You are done when:** It looks like a button and behaves like a link with the keyboard.
- **Reference:** [Button](../../starters/react-vite/src/components/ui/Button.tsx)
