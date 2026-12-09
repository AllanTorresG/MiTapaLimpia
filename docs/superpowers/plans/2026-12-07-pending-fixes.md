# Pending Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the two known product bugs (truck-sighting colonia selection, damage endpoint writing the wrong model), make backend tests deterministic without Supabase, and clear the remaining frontend lint errors — including the already-approved `index.html` change in the first commit.

**Architecture:** Pure, testable helpers are extracted for the truck-sighting form so they can run under the existing Vitest node environment (no jsdom). The Django bug is fixed at the query level and covered with API tests that run against an in-memory SQLite test settings module, removing the dependency on the broken `.env` Supabase URL. Lint fixes are additive and behavior-preserving except for the truck form rewrite.

**Tech Stack:** React 19 + Vite + Vitest (node env), Django REST Framework 6.x, `dj-database-url`, GitHub Issues (`gh` CLI), harness CLI (`bun src/cli.ts` from the sibling `llm-eval` repo).

**Spec:** `.harness/features/report-truck-sighting.md`, `.harness/features/report-container-damage.md`, `.harness/features/report-container-absent.md`

## Global Constraints

- Repo root: `D:\Users\Allan Torres\Documents\Proyectos programacion\MiTapaLimpia`.
- Frontend tests: `npm --prefix MiTapaLimpia run test` (Vitest, **node environment, no jsdom / no testing-library** — only pure functions or `renderToStaticMarkup`).
- Lint: `npm --prefix MiTapaLimpia run lint`.
- Backend tests (after Task 3): `python Backend/MiTapaLimpia/manage.py test MiTapaLimpiaAPI --settings=MiTapaLimpia.test_settings`.
- Shell is Windows PowerShell 5.1: never use `&&`; chain with `;` and `if ($?) { ... }`.
- Harness CLI lives at `D:\Users\Allan Torres\Documents\Proyectos programacion\llm-eval`; invoke as `bun "src/cli.ts" <cmd> "<repo>"`.
- **Never stage/commit** `.harness/`, `AGENTS.md`, `RTK.md`, `CLAUDE.local.md`, or `.claude/skills/harness-*` / `.agents/skills/harness-*`.
- Commits require explicit human approval before each `git commit` / `git push`.
- Out of scope (separate follow-up plan): closing all 23 acceptance-criteria evidence gaps listed by `harness doctor` (needs a full test-coverage + browser-evidence sweep across every feature).

---

### Task 0: Create tracker issues (harness preflight)

**Files:** none (GitHub issues only).

**Interfaces:**
- Produces: issue numbers referenced in later commit messages.

- [ ] **Step 1: Create the four issues**

```powershell
gh issue create --repo AllanTorresG/MiTapaLimpia --title "Fix TruckSightingModal colonia selection" --body "The dropdown option value is col.neighbourhood but handleColoniaChange looks up by id/colony/label, so colony stays empty and submission is always blocked. Extract pure helpers, store neighbourhood, send { colony, day, time_range }."
gh issue create --repo AllanTorresG/MiTapaLimpia --title "Fix report_damage_view using ContainerReport" --body "report_damage_view reads/creates ContainerReport (absence model) instead of ContainerDamage for dedupe/creation. Fix queries and add API tests."
gh issue create --repo AllanTorresG/MiTapaLimpia --title "Make backend tests independent of DATABASE_URL" --body "Add MiTapaLimpia/test_settings.py using in-memory SQLite and point the harness backend:test command at it so tests do not depend on the broken Supabase .env URL."
gh issue create --repo AllanTorresG/MiTapaLimpia --title "Clear remaining frontend lint errors" --body "6 ESLint errors: ContainerPopup isSubmitting unused, InfoPanel loading/error unused, TruckSightingModal fetchColonias-before-declared plus two unused err bindings."
```

- [ ] **Step 2: Record the issue numbers**

Copy the four issue numbers; use them in commit bodies (e.g. `Refs #12, #13`). Never invent a number — read them from the command output.

---

### Task 1: Fix TruckSightingModal colonia selection (+ include pending index.html)

**Files:**
- Create: `MiTapaLimpia/src/utils/truckSighting.js`
- Create: `MiTapaLimpia/src/utils/truckSighting.test.js`
- Modify: `MiTapaLimpia/src/components/TruckSightingModal.jsx`
- Include in commit: `MiTapaLimpia/index.html` (pre-approved removal of the duplicate `/src/style.css` link)

**Interfaces:**
- Produces: `buildTruckSightingPayload({ neighbourhood, day, time_range }) -> { colony, day, time_range }`
- Produces: `isTruckSightingComplete({ neighbourhood, day, time_range }) -> boolean`

- [ ] **Step 1: Write the failing test**

Create `MiTapaLimpia/src/utils/truckSighting.test.js`:

```js
import { describe, it, expect } from "vitest";
import {
  buildTruckSightingPayload,
  isTruckSightingComplete,
} from "./truckSighting";

describe("truck sighting helpers", () => {
  it("maps neighbourhood to colony for the sightings API", () => {
    expect(
      buildTruckSightingPayload({
        neighbourhood: "Centro",
        day: "Lunes",
        time_range: "06:00 - 08:00",
      }),
    ).toEqual({
      colony: "Centro",
      day: "Lunes",
      time_range: "06:00 - 08:00",
    });
  });

  it("rejects incomplete forms and accepts complete ones", () => {
    expect(
      isTruckSightingComplete({
        neighbourhood: "",
        day: "Lunes",
        time_range: "06:00 - 08:00",
      }),
    ).toBe(false);
    expect(
      isTruckSightingComplete({
        neighbourhood: "Centro",
        day: "",
        time_range: "",
      }),
    ).toBe(false);
    expect(
      isTruckSightingComplete({
        neighbourhood: "Centro",
        day: "Lunes",
        time_range: "06:00 - 08:00",
      }),
    ).toBe(true);
  });
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `npm --prefix MiTapaLimpia run test -- src/utils/truckSighting.test.js`
Expected: FAIL — cannot resolve module `./truckSighting`.

- [ ] **Step 3: Create the helpers**

Create `MiTapaLimpia/src/utils/truckSighting.js`:

```js
export function buildTruckSightingPayload({ neighbourhood, day, time_range }) {
  return { colony: neighbourhood, day, time_range };
}

export function isTruckSightingComplete({ neighbourhood, day, time_range }) {
  return Boolean(neighbourhood && day && time_range);
}
```

- [ ] **Step 4: Run the test and confirm it passes**

Run: `npm --prefix MiTapaLimpia run test -- src/utils/truckSighting.test.js`
Expected: PASS (2 tests).

- [ ] **Step 5: Rewrite the component form logic**

In `MiTapaLimpia/src/components/TruckSightingModal.jsx`:

1. Update imports (top of file):
```js
import { useState, useEffect } from "react";
import { getColonias } from "../services/coloniasService";
import { reportTruckSighting } from "../services/containerService";
import {
  buildTruckSightingPayload,
  isTruckSightingComplete,
} from "../utils/truckSighting";
```

2. Initial state (lines ~30-34) becomes:
```js
  const [formData, setFormData] = useState({
    neighbourhood: "",
    day: "",
    time_range: "",
  });
```

3. Move the `fetchColonias` definition **above** the `useEffect` so it is declared before use, and use optional catch binding:
```js
  const fetchColonias = async () => {
    setLoadingColonias(true);
    setErrorColonias(null);
    try {
      const data = await getColonias();
      setColonias(Array.isArray(data) ? data : []);
    } catch {
      setErrorColonias(
        "No se pudieron cargar las colonias. Por favor intenta nuevamente.",
      );
    } finally {
      setLoadingColonias(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchColonias();
    }
  }, [isOpen]);
```

4. Delete the whole `handleColoniaChange` function (lines ~59-80).

5. In `handleSubmit`, replace the guard and the call:
```js
    if (!isTruckSightingComplete(formData)) {
      setError("Por favor completa todos los campos");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await reportTruckSighting(buildTruckSightingPayload(formData));
      alert("Reporte enviado correctamente");
      setFormData({ neighbourhood: "", day: "", time_range: "" });
      onClose();
    } catch {
      setError("Error al enviar el reporte. Por favor intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
```

6. In `handleClose`, reset with:
```js
    setFormData({ neighbourhood: "", day: "", time_range: "" });
```

7. Replace the select (lines ~202-214) with:
```jsx
              <select
                name="neighbourhood"
                onChange={handleChange}
                className="min-h-11 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                required
                value={formData.neighbourhood}
              >
                <option value="">Selecciona una colonia</option>
                {colonias.map((col, index) => (
                  <option key={col.id || col.zip_code || index} value={col.neighbourhood}>
                    {col.neighbourhood} CP: {col.zip_code}
                  </option>
                ))}
              </select>
```

8. Replace the submit disabled expression (lines ~276-278) with:
```jsx
              disabled={
                !formData.neighbourhood ||
                !formData.day ||
                !formData.time_range ||
                isSubmitting
              }
```

- [ ] **Step 6: Verify tests and lint scope**

Run: `npm --prefix MiTapaLimpia run test`
Expected: PASS (all tests, including the 2 new ones).

Run: `npm --prefix MiTapaLimpia run lint`
Expected: no `TruckSightingModal.jsx` errors remain; only `ContainerPopup.jsx` and `InfoPanel.jsx` errors remain (fixed in Task 2).

- [ ] **Step 7: Commit (ask the human first)**

```powershell
git add "MiTapaLimpia/index.html" "MiTapaLimpia/src/utils/truckSighting.js" "MiTapaLimpia/src/utils/truckSighting.test.js" "MiTapaLimpia/src/components/TruckSightingModal.jsx"
git commit -m "Fix truck sighting colonia selection and remove duplicate stylesheet link"
```

---

### Task 2: Clear remaining frontend lint errors

**Files:**
- Modify: `MiTapaLimpia/src/components/ContainerPopup.jsx`
- Modify: `MiTapaLimpia/src/components/InfoPanel.jsx`

**Interfaces:**
- Consumes: nothing new.
- Produces: `npm run lint` exits 0.

- [ ] **Step 1: Use `isSubmitting` in ContainerPopup**

In `MiTapaLimpia/src/components/ContainerPopup.jsx`, add `disabled={isSubmitting}` to all three action buttons (`handdleView`, `handdleDamage`, `handdleVerification`) and append
`disabled:opacity-50 disabled:cursor-not-allowed` to each `className`. Example for the first button (lines ~234-241):

```jsx
          <button
            type="button"
            onClick={handdleView}
            disabled={isSubmitting}
            className="flex min-h-11 w-full items-center gap-2 rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-left text-xs font-medium text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-1 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
          >
```

Apply the same two additions to the `handdleDamage` and `handdleVerification` buttons.

- [ ] **Step 2: Render `loading` / `error` in InfoPanel**

In `MiTapaLimpia/src/components/InfoPanel.jsx`, immediately before the description paragraph (line ~113), insert:

```jsx
          {loading && (
            <p className="text-gray-500 text-xs sm:text-sm">
              Cargando información…
            </p>
          )}
          {error && (
            <p className="text-red-600 text-xs sm:text-sm">{error}</p>
          )}
```

- [ ] **Step 3: Verify lint is clean**

Run: `npm --prefix MiTapaLimpia run lint`
Expected: `0 problems` and exit 0.

- [ ] **Step 4: Verify tests still pass**

Run: `npm --prefix MiTapaLimpia run test`
Expected: PASS.

- [ ] **Step 5: Commit (ask the human first)**

```powershell
git add "MiTapaLimpia/src/components/ContainerPopup.jsx" "MiTapaLimpia/src/components/InfoPanel.jsx"
git commit -m "Use submission and loading state to clear lint errors"
```

---

### Task 3: Deterministic backend test settings

**Files:**
- Create: `Backend/MiTapaLimpia/MiTapaLimpia/test_settings.py`
- Modify (harness, NOT committed): `.harness/config.json`

**Interfaces:**
- Produces: importable settings module `MiTapaLimpia.test_settings` with `DATABASES['default']` pointing at in-memory SQLite.

- [ ] **Step 1: Create the test settings module**

Create `Backend/MiTapaLimpia/MiTapaLimpia/test_settings.py`:

```python
from .settings import *  # noqa: F401,F403

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": ":memory:",
    }
}
```

- [ ] **Step 2: Run the existing backend suite against it**

Run: `python Backend/MiTapaLimpia/manage.py test MiTapaLimpiaAPI --settings=MiTapaLimpia.test_settings`
Expected: 3 tests pass (the existing `CreateDepositThrottleTests`). No Supabase auth error.

- [ ] **Step 3: Point the harness command at the test settings**

In `.harness/config.json`, change both occurrences of
`python Backend/MiTapaLimpia/manage.py test MiTapaLimpiaAPI`
to
`python Backend/MiTapaLimpia/manage.py test MiTapaLimpiaAPI --settings=MiTapaLimpia.test_settings`
(`commands.backend:test` on line 33 and `verification.commands[1]` on line 40). Also update the `verification.notes` sentence that claims tests fail for environmental reasons to say tests use the in-memory SQLite test settings.

- [ ] **Step 4: Refresh harness-managed files**

Run from `D:\Users\Allan Torres\Documents\Proyectos programacion\llm-eval`:

```powershell
bun "src/cli.ts" refresh "D:\Users\Allan Torres\Documents\Proyectos programacion\MiTapaLimpia"
```

Expected: `[OK]` lines; `AGENTS.md` now shows the updated `backend:test` command. Confirm `git status` shows no harness artifacts.

- [ ] **Step 5: Commit only the tracked settings module (ask the human first)**

```powershell
git add "Backend/MiTapaLimpia/MiTapaLimpia/test_settings.py"
git commit -m "Add SQLite test settings to decouple backend tests from DATABASE_URL"
```

---

### Task 4: Fix report_damage_view to use ContainerDamage

**Files:**
- Modify: `Backend/MiTapaLimpia/MiTapaLimpiaAPI/views.py`
- Modify: `Backend/MiTapaLimpia/MiTapaLimpiaAPI/tests.py`

**Interfaces:**
- Consumes: `MiTapaLimpia.test_settings` from Task 3.
- Produces: `POST /api/report-damage/` writes `ContainerDamage` rows, 409 on duplicate device, sets `status=False` on the 2nd report.

- [ ] **Step 1: Write the failing API tests**

Append to `Backend/MiTapaLimpia/MiTapaLimpiaAPI/tests.py`:

```python
from .models import ContainerDamage, ContainerReport, TrashDeposits


class ReportDamageTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.device_id = "11111111-1111-1111-1111-111111111111"
        self.other_device_id = "22222222-2222-2222-2222-222222222222"
        self.container = TrashDeposits.objects.create(
            latitude="14.906464",
            longitude="-92.263425",
            title="Contenedor de prueba",
            description="Calle de prueba",
        )

    def report(self, device_id):
        return self.client.post(
            "/api/report-damage/",
            {"container_id": self.container.id, "device_id": device_id},
            format="json",
        )

    def test_first_damage_report_creates_container_damage(self):
        response = self.report(self.device_id)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            ContainerDamage.objects.filter(container=self.container).count(), 1
        )
        self.assertEqual(
            ContainerReport.objects.filter(container=self.container).count(), 0
        )

    def test_second_damage_report_marks_status_false(self):
        self.report(self.device_id)
        response = self.report(self.other_device_id)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.container.refresh_from_db()
        self.assertFalse(self.container.status)

    def test_duplicate_damage_report_is_rejected(self):
        self.report(self.device_id)
        response = self.report(self.device_id)

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(
            ContainerDamage.objects.filter(container=self.container).count(), 1
        )

    def test_absence_report_does_not_block_damage_report(self):
        ContainerReport.objects.create(
            container=self.container, device_id=self.device_id
        )

        response = self.report(self.device_id)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            ContainerDamage.objects.filter(container=self.container).count(), 1
        )
```

- [ ] **Step 2: Run the new tests and confirm they fail**

Run: `python Backend/MiTapaLimpia/manage.py test MiTapaLimpiaAPI.tests.ReportDamageTests --settings=MiTapaLimpia.test_settings`
Expected: FAIL — `test_first_damage_report_creates_container_damage` sees 0 `ContainerDamage` rows; `test_absence_report_does_not_block_damage_report` gets 409.

- [ ] **Step 3: Fix the view**

In `Backend/MiTapaLimpia/MiTapaLimpiaAPI/views.py`:

1. Line 4 import becomes:
```python
from .models import TrashDeposits, Neighbourhoods, ContainerVerification, ContainerReport, ContainerDamage
```

2. In `report_damage_view`, change the dedupe query (lines ~220-223) to:
```python
    already_reported = ContainerDamage.objects.filter(
            container = container,
            device_id = device_id
        ).exists()
```

3. Change the create call (lines ~235-238) to:
```python
            ContainerDamage.objects.create(
                    container = container,
                    device_id = device_id,
                )
```

Leave `report_count = container.damage.count()` and the response body unchanged.

- [ ] **Step 4: Run the new tests and confirm they pass**

Run: `python Backend/MiTapaLimpia/manage.py test MiTapaLimpiaAPI.tests.ReportDamageTests --settings=MiTapaLimpia.test_settings`
Expected: PASS (4 tests).

- [ ] **Step 5: Run the full backend suite**

Run: `python Backend/MiTapaLimpia/manage.py test MiTapaLimpiaAPI --settings=MiTapaLimpia.test_settings`
Expected: PASS (7 tests).

- [ ] **Step 6: Commit (ask the human first)**

```powershell
git add "Backend/MiTapaLimpia/MiTapaLimpiaAPI/views.py" "Backend/MiTapaLimpia/MiTapaLimpiaAPI/tests.py"
git commit -m "Fix damage reports to use ContainerDamage model"
```

---

### Task 5: Capture evidence for the fixed features

**Files:**
- Evidence (invisible): `.harness/evidence/report-container-damage/`, `.harness/evidence/report-truck-sighting/`
- Update (invisible): `.harness/features/report-container-damage.md`, `.harness/features/report-truck-sighting.md`

**Interfaces:**
- Consumes: the tests from Tasks 1 and 4, and the test settings from Task 3.

- [ ] **Step 1: Capture damage evidence (AC-1..AC-3)**

Run from `D:\Users\Allan Torres\Documents\Proyectos programacion\llm-eval` (note the double `-- --`, required because Bun eats the first `--`):

```powershell
bun "src/cli.ts" evidence capture report-container-damage AC-1 "D:\Users\Allan Torres\Documents\Proyectos programacion\MiTapaLimpia" -- -- 'python Backend/MiTapaLimpia/manage.py test MiTapaLimpiaAPI.tests.ReportDamageTests.test_first_damage_report_creates_container_damage --settings=MiTapaLimpia.test_settings'
bun "src/cli.ts" evidence capture report-container-damage AC-2 "D:\Users\Allan Torres\Documents\Proyectos programacion\MiTapaLimpia" -- -- 'python Backend/MiTapaLimpia/manage.py test MiTapaLimpiaAPI.tests.ReportDamageTests.test_second_damage_report_marks_status_false --settings=MiTapaLimpia.test_settings'
bun "src/cli.ts" evidence capture report-container-damage AC-3 "D:\Users\Allan Torres\Documents\Proyectos programacion\MiTapaLimpia" -- -- 'python Backend/MiTapaLimpia/manage.py test MiTapaLimpiaAPI.tests.ReportDamageTests.test_duplicate_damage_report_is_rejected --settings=MiTapaLimpia.test_settings'
```

Expected: each prints `[OK] Evidence AC-n ... command exited 0`.

- [ ] **Step 2: Capture truck-sighting helper evidence (AC-1)**

```powershell
bun "src/cli.ts" evidence capture report-truck-sighting AC-1 "D:\Users\Allan Torres\Documents\Proyectos programacion\MiTapaLimpia" -- -- 'npm --prefix MiTapaLimpia run test -- src/utils/truckSighting.test.js'
```

Expected: `[OK] Evidence AC-1 ... command exited 0`.

- [ ] **Step 3: Remove the resolved "Observed defect" notes**

In `.harness/features/report-container-damage.md` delete line 15 (the `Observed defect` bullet). In `.harness/features/report-truck-sighting.md` delete line 17 (the `Observed defect` bullet).

- [ ] **Step 4: Run the harness doctor**

Run from `llm-eval`:

```powershell
bun "src/cli.ts" doctor "D:\Users\Allan Torres\Documents\Proyectos programacion\MiTapaLimpia"
```

Expected: no FAIL. The remaining evidence WARN now excludes `report-container-damage` AC-1..3; other features stay WARN until the follow-up evidence plan.

---

## Verification Summary

Run all deterministic checks at the end:

```powershell
npm --prefix MiTapaLimpia run lint
npm --prefix MiTapaLimpia run test
python Backend/MiTapaLimpia/manage.py test MiTapaLimpiaAPI --settings=MiTapaLimpia.test_settings
```

Expected: lint `0 problems`, frontend tests pass, backend 7 tests pass.

## Out of Scope (follow-up plan)

- Closing the remaining 23 acceptance-criteria evidence gaps from `harness doctor` (requires per-feature API tests, browser screenshots, and route/nearby UI verification).
- Fixing `report_location_view`'s `container.delete` (missing parentheses at `views.py:178`) — a separate absence-endpoint bug not in the current backlog.
- Any deployment/`.env` Supabase credential repair.

## Self-Review

- **Spec coverage:** Task 1 covers `report-truck-sighting` AC-1 (validation) and the colonia defect; Task 4 covers `report-container-damage` AC-1..AC-3; Task 3 removes the backend test blocker recorded in `AGENTS.md`; Task 2 + the `index.html` step cover the lint backlog and the user-requested pending change.
- **Placeholder scan:** all code/steps are concrete; no TBDs.
- **Type consistency:** `buildTruckSightingPayload` / `isTruckSightingComplete` names match between test, module, and component; `ContainerDamage` import name matches `models.py`; `test_settings` module path matches the `--settings` flag and the harness config update.
