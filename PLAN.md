# PawsRate Plan

PawsRate is a learning project for recording food preferences: what a pet tried, their reaction, and useful notes. Keep the product small enough to support deliberate engineering and design-system practice.

## 1. Style Foundation Cleanup

**Problem:** the initial visual work established useful global partials and tokens, but some older styles, unused animation code, raw visual values, and overlapping card/dashboard rules remain.

**System limits:** styles are global SCSS compiled by Vite. `_tokens.scss` is the sole implemented token source; the app has no component-library or token-build pipeline.

**Rules:** use semantic tokens for reusable visual roles; keep layout measurements local when they are not a shared role; retain only selectors and tokens with a current purpose; preserve the existing global-SCSS approach.

**Done when:** token roles are clear and used consistently, dead animation and legacy styles are removed, raw reusable visual values are tokenized or deliberately localized, and light and dark themes have been reviewed on implemented screens.

**Open questions:** should Open Props remain an optional reference, or should its stylesheet be adopted for a defined, limited role?

## 2. Account Boundary

**Problem:** sign-in, account creation, password reset, and sign-out are present only as prototype navigation.

**System limits:** a real account system adds security, privacy, and data-migration requirements beyond the current local prototype.

**Rules:** decide whether multi-device data and real accounts are needed before selecting an authentication provider or backend. Do not present prototype navigation as authentication.

**Navigation:** when real authentication is added, keep the shared header and 404-page suggested links in sync with auth state (for example, do not show Dashboard to signed-out users or Sign In to signed-in users) and guard private routes.

**Done when:** the chosen account boundary is documented and the application behavior matches it.

**Open questions:** is PawsRate intended to remain a local personal tracker, or does it need user accounts and synchronized data?

## Curated Pet food Database

### Slice 1 — Schema, Brand Dictionary & Strict Validator

"Create a strict TypeScript interface and Zod schema (src/types/petFood.ts) for our curated pet food catalog. Fields must include: id (deterministic slug formatted as ${brandSlug}-${normalizedName}-${foodTypeSlug}), brand, brandSlug, productName, species (dog | cat), foodType (Dry Kibble | Wet Food | Raw | Treat), primaryProteins (string array), lifeStage (puppy | adult | senior | all), tags (e.g., grain-free), searchAliases, and verified (boolean).
Create src/data/brands.json mapping canonical brand names to their slugs and common spelling aliases (e.g., "Hill's Science Diet" matching "Hills", "Hill's", "Science Diet").
Build a Node validation script (npm run validate:foods) that checks src/data/petFoods.json and fails with a non-zero exit code if it detects: schema/enum violations, unmapped brand names, non-deterministic or duplicate id slugs, unnormalized smart quotes/Unicode characters, leftover weight/packaging tokens (lb, oz, kg, canned, pouch, bag) inside productName, or >85% fuzzy string similarity within the same brandSlug and foodType."

### Slice 2 — Normalized Seed Dataset (Top 50 Core SKUs)

"Populate src/data/petFoods.json with 50 real dog food products across Dry Kibble, Wet Food, Raw, and Treat using only canonical brands from src/data/brands.json. Strip all bag weights, packaging types, and marketing fluff (Grain-Free, Formula, All Life Stages) from productName, moving dietary attributes into tags and lifeStage. Populate primaryProteins and searchAliases for each item, then run npm run validate:foods to verify zero errors."

### Slice 3 — Client-Side Search & Drawer Autocomplete Wiring

"Wire the 'Food Name or Brand' input in the 'Rate a New Food' drawer to a client-side search utility over src/data/petFoods.json. Normalize both the query and dataset fields (lowercase, strip punctuation/apostrophes, normalize & to and) and match across brand, productName, searchAliases, and primaryProteins. When the user selects a suggestion, store the foodId on the log entry and auto-populate the Food Type dropdown if it hasn't been manually selected yet."

### Slice 4 — Custom Fallback & CLI Batch Importer

"Add a 'Can't find it? Add custom food' option at the bottom of the autocomplete dropdown that lets the user enter a custom food name/brand, saving it to localStorage with verified: false so logging is never blocked. Also build a CLI batch importer (scripts/import-foods.js) that accepts a raw JSON/CSV file, maps brand aliases to canonical names, strips weight/packaging strings via regex, flags >85% fuzzy duplicates for manual review, generates deterministic slug IDs, and validates the merged output with npm run validate:foods."

## Pet Profile (done)

**Problem:** weight and age are free text, so they accept anything and age goes out of date. Species is always Dog, and sensitivities are one block of text that foods cannot be matched against.

**System limits:** the profile is saved only in the browser through `loadPetProfile` and `savePetProfile`; profiles already saved there use the old text fields.

**Rules:**

- Weight is a number in lb or kg; switching converts the value, and the choice is saved.
- Age comes from a birthdate or an approximate age, or is unknown. Age is calculated, and an approximate age keeps counting from the date it was entered.
- Species is Dog or Cat.
- Known sensitivities are separate items: common suggestions or custom entries. Diet notes stay as notes.
- Future birthdates and impossible weights are rejected with clear errors.
- Text already saved in the old fields is never silently dropped.
- Editing an existing profile is separate from creating one; first-time setup gets its own flow, planned below.
- An unknown exact birthdate is a quick exception, not a set of modes to choose between.
- Required fields are marked with an asterisk, not a word. Optional fields are unmarked unless a mark makes the form faster to fill out.

**Done when:** a user can enter, change, and clear every field by keyboard or touch; the values survive a reload; and an existing profile carries over.

**Built:** structured profile fields, rules, and migration (`petProfile.ts`), edited as one form in two parts, basics and food needs, saved together (`PetProfileSummary`, `PetProfileForm`). The field components can be reused in first-time setup.

**Open questions:** should v1 support multiple pets?

## Save Celebration (done)

**Problem:** saving user-entered content gives no feedback beyond the form closing, so it feels flat and people cannot be sure it worked.

**System limits:** the profile and photo are saved in the browser; food records last only until reload. New foods cannot be saved until food suggestions exist, so only edits to foods can be celebrated today.

**Rules:**

- Celebrate only after a save succeeds; a failed save shows its error and nothing else.
- Never block or delay the next action, and never move page content.
- Every save, create, and delete is confirmed by a toast (next task). Celebrations are extra, and only for these moments:

| Moment                                                                            | Celebration      |
| --------------------------------------------------------------------------------- | ---------------- |
| Photo added or changed                                                            | Pet reaction     |
| Profile created, or an edit changes at least one detail                           | Pet reaction     |
| Food created as Loved It, or an edit changes its rating to Loved It               | Confetti         |
| Any other food create or edit, including Not a Fan, Meh, Still Testing, and notes | None, toast only |
| Photo removed, or anything deleted                                                | None, toast only |
| Save failed                                                                       | None, error only |

- The pet's comments appear only on the profile card, never on food cards.
- Never run two celebrations at once; the newest one replaces the last.
- Respect reduced-motion settings and announce the save to screen readers.
- Add no dependency unless it clearly earns its size.

**Done when:** saving a profile, photo, or food rating feels rewarding, is clearly confirmed for everyone, and stays pleasant when repeated many times.

**Built:** the moments above (`celebration.ts`, `SaveBubble`, `Confetti`).

**Open questions:** should first-time moments, such as the first photo or the tenth food, get something bigger?

## Toasts (done)

**Problem:** saves, creates, and deletes have no consistent visible confirmation.

**System limits:** screen readers must hear each save once, from the toast only.

**Rules:**

- Appears in the bottom right corner for every successful save, create, and delete, alongside any celebration.
- Says plainly what happened in one short line, without food names, which can be very long. "Tail wags all around!" is saved for a later use.
- Must not cover controls on phones, take focus, or stack endlessly; people get enough time to read it and can dismiss it.
- Errors stay next to what failed.
- Deletes offer no undo; the confirmation before deleting is the safeguard.
- Edit forms cannot be saved until something has changed. Where that cannot be relied on, raise it and decide case by case.

**Done when:** every successful save, create, and delete is confirmed the same way, visually and to screen readers.

**Built:** `Toast`, built on Bootstrap's toast; edit forms enable saving once something has changed, including a half-typed date (`hasIncompleteInput`). Sign-in and sign-up stay enabled, and new foods keep waiting for a chosen food.

## Minimum for a Working App

- **Pet profile:** Create a pet profile and associate each food record with one; decide whether v1 supports multiple pets.
- **Durable data:** Choose reversible local-first storage; keep profiles and food records after reloads; validate required fields and surface save/load failures. Built: the pet profile and photo are saved in the browser (`loadPetProfile`, `savePetProfile`); food records are not yet.
- **Core verification:** Verify profile creation, reload persistence, and core food-log flows after storage is added.

## Later

### Pet Photo Framing

**Problem:** pet photos are cropped automatically to the center, so a face near an edge of a tall or wide photo can be cut off.

**System limits:** only the cropped 320px image is saved, in this browser; the original photo is not kept.

**Rules:** framing must work by touch (including pinch), mouse, trackpad, and keyboard. It applies wherever a pet photo can be changed, and leaving without saving keeps the previous photo.

**Done when:** a user can position and zoom a chosen photo so the pet's face is framed as they want, on phone and desktop, and the saved avatar matches what they saw.

**Open questions:** should the original be kept so a photo can be reframed later? Is a library worth adding for gestures?

### Other

- **Reminder, treat icons:** the fish, cookie, star, bone, and drumstick icons tried for the save celebration are cute; look for other places in the app to use them.
- **First-time pet setup:** a new user creates a pet profile through its own onboarding flow, separate from editing. Done when a new user can reach a usable profile with only the required fields, and skip the rest. Open question: does this wait for account creation?
- **Breed, sex, and spayed/neutered:** record these on the pet profile if the app will use them, for example to surface breed-specific foods. Open questions: how to handle mixed or unknown breeds, and what each field would change in the app.
- Review the planned system dark theme after the light foundation is clean.
- Add automated tests when records or persistence introduce behavior that needs regression coverage.
- Relevant Reminders / Watchlist (Optional)
  -- Short, food-specific notes like "Check stomach reaction after salmon topper" or "Reorder freeze-dried treats"—replacing leftover unrelated placeholders.
  -- Why it matters: A small checklist or reminder strip is helpful only when tied to the pet's food routine. Keeping it tight helps you practice scope restraint—knowing what to cut so the food log stays front and center.
