# Learning example: do not lose what the user typed

**For learning only.** Nothing here changes the architecture guide, and the starter does not include it.

**In plain words:** someone is halfway through a form. They click another page, close the tab, or a new version of the site is released. Each of these can throw the work away without asking.

```mermaid
flowchart TB
  T["User has typed something"] --> N{"What happens next?"}
  N -->|"another page in the app"| A["Ask first"]
  N -->|"reload or close"| B["Browser asks first"]
  N -->|"a release removed an old file"| C["Do not reload by itself"]
```

The third case builds on section 2.1 of the [companion guide](../Runtime%20and%20Distributed%20Front-End%20Engineering%20Practices.md), which reloads an old tab once. This example adds one condition: not while there is unsaved input.

The code was added to a copy of the [React starter](../../../../starters/react-vite/README.md) and passed its type check, lint, tests and build. Paths are inside `starters/react-vite/`.

## 1. Remember which screens hold unsaved input

`src/lib/unsavedChanges.ts`:

```ts
/** Screens that currently hold input the user has not saved. */
const dirty = new Set<symbol>();

export function markUnsaved(): () => void {
  const key = Symbol();
  dirty.add(key);
  return () => dirty.delete(key);
}

export const hasUnsavedChanges = () => dirty.size > 0;
```

## 2. Ask before leaving

`src/hooks/useLeaveGuard.ts`:

```ts
import { useBlocker } from "@tanstack/react-router";
import { useEffect } from "react";
import { markUnsaved } from "@/lib/unsavedChanges";

/** Asks before unsaved input is lost: on navigation in the app, and on reload or close. */
export function useLeaveGuard(isDirty: boolean) {
  useBlocker({
    shouldBlockFn: () => isDirty && !window.confirm("Leave without saving your changes?"),
    enableBeforeUnload: () => isDirty,
  });

  useEffect(() => (isDirty ? markUnsaved() : undefined), [isDirty]);
}
```

## 3. Recover from a release without losing work

`src/lib/staleRelease.ts`:

```ts
import { hasUnsavedChanges } from "@/lib/unsavedChanges";

const RELOAD_KEY = "vite-preload-reload";

/** A deployment removed a file this old tab asked for. Reload once, unless work would be lost. */
export function recoverFromStaleRelease(event: Event, reload: () => void) {
  if (hasUnsavedChanges() || sessionStorage.getItem(RELOAD_KEY)) return;
  sessionStorage.setItem(RELOAD_KEY, "1");
  event.preventDefault();
  reload();
}
```

In `src/main.tsx`, import it and register it:

```ts
window.addEventListener("vite:preloadError", (event) => recoverFromStaleRelease(event, () => window.location.reload()));
```

## 4. Use it in a form

`src/features/note/components/NoteDraft.tsx`:

```tsx
import { useState } from "react";
import { useLeaveGuard } from "@/hooks/useLeaveGuard";

export function NoteDraft() {
  const [text, setText] = useState("");
  useLeaveGuard(text !== "");

  return (
    <label>
      Note
      <textarea value={text} onChange={(event) => setText(event.target.value)} />
    </label>
  );
}
```

A real form would pass React Hook Form's `formState.isDirty`, and turn the guard off once the save succeeds.

## 5. Prove it

`src/features/note/components/NoteDraft.test.tsx`:

```tsx
import {
  Link,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NoteDraft } from "@/features/note/components/NoteDraft";
import { recoverFromStaleRelease } from "@/lib/staleRelease";

function renderDraft() {
  const rootRoute = createRootRoute();
  const draft = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: () => (
      <>
        <NoteDraft />
        <Link to={"/other" as "/"}>Other page</Link>
      </>
    ),
  });
  const other = createRoute({ getParentRoute: () => rootRoute, path: "/other", component: () => <h1>Other</h1> });
  const router = createRouter({
    routeTree: rootRoute.addChildren([draft, other]),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  // A standalone test router, so its type differs from the app's registered one.
  render(<RouterProvider router={router as never} />);
}

describe("NoteDraft", () => {
  beforeEach(() => sessionStorage.clear());

  it("stays on the page when the user does not want to lose the note", async () => {
    const user = userEvent.setup();
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    renderDraft();

    await user.type(await screen.findByLabelText("Note"), "half written");
    await user.click(screen.getByRole("link", { name: "Other page" }));

    expect(confirm).toHaveBeenCalled();
    expect(screen.getByLabelText<HTMLTextAreaElement>("Note").value).toBe("half written");
  });

  it("leaves without asking when nothing was typed", async () => {
    const user = userEvent.setup();
    const confirm = vi.spyOn(window, "confirm");
    renderDraft();

    await user.click(await screen.findByRole("link", { name: "Other page" }));

    expect(await screen.findByRole("heading", { name: "Other" })).toBeTruthy();
    expect(confirm).not.toHaveBeenCalled();
  });

  it("does not reload for a new release while a note is unsaved", async () => {
    const user = userEvent.setup();
    const reload = vi.fn();
    renderDraft();
    const note = await screen.findByLabelText("Note");

    await user.type(note, "x");
    recoverFromStaleRelease(new Event("vite:preloadError"), reload);
    expect(reload).not.toHaveBeenCalled();

    await user.clear(note);
    recoverFromStaleRelease(new Event("vite:preloadError"), reload);
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
```

## Limits

The browser shows its own wording on reload and close, and may show nothing if the user never interacted with the page.
