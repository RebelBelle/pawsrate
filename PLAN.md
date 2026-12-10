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

### Slice 1: Fields, Brand List, and Checker (done)

**Problem:** the app has no food data, and it is unclear which facts are worth recording.

**System limits:** no free database covers North America well. Open Pet Food Facts is thin there and likely share-alike, so it is inspiration only. Data ships with the app, so it stays small.

**Rules:**

- Cap the pilot at 50 foods until the fields prove right.
- Record facts by hand from brand sites, with a source link and the date checked. Retailers are for cross-checking only. No marketing text or images.
- Record which common sensitivities a label clearly lists, and which a vague ingredient could hide. Never imply that a food is free of one, or safe.
- Leave out full ingredients, countries, price, sizes, images, calories, and protein percentages until something uses them.
- The brand is the name on the package (Go! Solutions, Summit). Its maker (Petcurean) is the brand's `parentCompany`, stored once per brand. A product line is used only when the package leads with the company's own name (Hill's, then Science Diet).
- An id never changes once a food is added, even if the brand renames it, so saved ratings keep their food.
- Add no packages. Reconsider Zod in Slice 4, when data comes from outside.

**Done when:** `npm run validate:foods` fails on bad fields, unknown brands or lines, badly formed or duplicate ids, the same food twice, brand claims in tags, smart characters, sizes or marketing words in names, near-duplicate names, and going over the cap.

**Built:** `petFood.ts`, `petFoodId.ts`, `brands.json`, `validateFoods.ts`; the checker is part of `npm run check`.

### Slice 2: Pilot Foods (done)

**Problem:** the fields are untested against real labels.

**System limits:** only products whose brand site shows the full ingredient list can be recorded.

**Rules:** 4 kibble, 3 wet, 2 raw, and 1 treat for dogs; 1 kibble and 1 wet for cats. Include a puppy food, a single-protein food, a poultry-free food, one that differs between the US and Canada, and a very long name.

**Done when:** all 12 pass the checker, each has a source link, and any field that did not fit is fixed or dropped.

**Label rules:** food type is the form (kibble, wet, raw, treat). Any food the brand says can be used as a topper also gets the `topper` tag, so one food can be found both ways, and broths fit without a category of their own. a named oil, fat, or flavor counts as listed (fish oil is Fish). Spelt is a kind of wheat, so it counts as Wheat. A vague one, such as "natural flavors" or "vegetable oil", makes the groups it could hide unclear, unless they are listed. Brand claims such as "chicken-free" are not recorded and change nothing.

**Built:** 30 foods from 14 brands in `petFoods.json`: the first 12, then 18 more. The pilot added Pork and Turkey to the sensitivities, allowed an unstated life stage, and allowed similar names with different main proteins. One food sold in both countries lists its ingredients in a different order but names the same groups, so no country field was needed.

**Waiting:** the two Performatrin Bites come from a search summary, not a page or label we read, so they are tagged `needs label check`.

**Sensitivity list (settled 2026-12-08):** Duck was added, since vets often see dogs that react to chicken also react to duck, and it is a main protein in several foods. Pea and Shellfish were left out: pea is avoided over heart disease (DCM), not allergies, and shellfish is a rare allergen and rare in these foods; a pet's custom sensitivities can still record either. Every label was rechecked for Duck except the four Performatrin foods, whose pages block automated reading. The two Duck & Turkey recipes name duck, so they list it; the two Lamb & Pork recipes are tagged `needs label check` until a person checks them for duck.

**Open questions:** none. Each new group still means rechecking every label.

### Slice 3: Food Search and Product Facts (done)

**Problem:** the drawer's food search has no data, so no new food can be saved. Entries also keep their own copy of the food's name and type, so two entries for one food can disagree.

**System limits:** search runs in the browser over at most 50 foods that ship with the app. Entries last only until reload, so none need migrating. Only foods in the data can be logged. There is no test runner.

**Rules:**

- Product facts belong to the food. An entry stores only the food's id, rating, date, and notes; name and type are looked up. Food Type is not an input when adding or editing. This replaces the earlier auto-fill idea.
- A food is never removed from the data once added, so every entry keeps its food.
- The development sample entries use real foods from the data, with the same shape as any other entry. About five cover each rating, Still Testing, one food logged twice with a changed rating, and an entry with no date. Their notes describe only the pet's reaction, never the brand.
- Queries and food text are compared the same way, reusing `toSlug`: case, accents, apostrophes, and punctuation do not matter, and `&` equals `and`. A query needs two letters or digits after that.
- Every word in the query must start a word in one of the searched fields, in any order. Words can match different fields, so "petcurean lamb" works.
- Searched fields: brand, brand aliases, maker, product line, product name, search aliases, main proteins, food type (and raw format), and the `topper` tag. Other tags, such as `needs label check`, are never searched.
- Spellings this misses, such as "nd" for N&D or "id" for i/d, are fixed with aliases in the data. No typo matching yet.
- Order: the pet's own species, then name, line, and brand matches ahead of matches that need the maker, protein, type, or topper, then alphabetical. Foods for the other species stay findable and are clearly identified.
- Names that look alike can be told apart by brand, species, and type, not by color alone.
- The same food can be logged again, since pets change their minds. People are told it is already logged before they save, and it never blocks saving.
- A new entry's date starts as today in local time and can be cleared or changed.
- Editing keeps the entry's food fixed. Changing the search text after choosing a food clears the choice.
- Every result is reachable and kept in view by keyboard, Escape closes the results before the drawer, and screen readers hear whether there are results.
- The food log's own search keeps finding entries by the food's name and brand, and by notes.
- Remove what the data cannot fill: image, ingredients, categories, and labels in the drawer, and the entry's unused tags. Add no packages.

**Done when:**

- "Petcurean" finds all Go! Solutions and Summit foods; "hills", "Hill's", "entree", "spot & tango", "nd", and "topper" find what they should; "label check" and nonsense find nothing, and say so.
- For a cat, "beef" lists the cat food first; for a dog, the dog foods.
- A food can be found, chosen, saved, edited, and logged again by keyboard and by touch, at phone and desktop widths, in light and dark.
- Two entries for one food always show the same name and type.
- A new Loved It food gets confetti, and other new foods get only the toast, as the save table says.
- `npm run check` passes.

**Not in this slice:** custom foods (undecided, see Later), saving entries across reloads (since built, see Durable data), sensitivity matches, and upgrading the food log search.

**Built:** search and product lookups in `petFoodCatalog.ts`; food rows and the chosen food in `FoodSummary`, with previous tries in the drawer; entries hold `foodId` and look up name and type. Rating labels moved to `foodRating.ts`. Aliases added for N&D and i/d.

### Slice 4: Growing the Food Data

**Problem:** 30 foods are too few for most people to find what their pet eats, and adding each one by hand is slow.

**System limits:** foods are recorded from brand sites, and label facts need a person to read the ingredient list. The checker caps the data at 100 foods (raised from 50 on 2026-12-08).

**Rules:**

- The sensitivity list is settled (Slice 2). Adding a group later means rechecking every label first.
- A batch of foods comes from a CSV or JSON file and changes nothing until it is reviewed.
- Match brand aliases to their brand, remove sizes and packaging from names, create ids the same way as today, and flag likely duplicates for a person to decide.
- Never guess label facts or copy marketing text. Every food keeps a source link and the date checked, and one with no label read is tagged `needs label check`.
- Imported foods pass the same checker as foods added by hand.
- Only a label on the brand's own site is recorded. A food whose brand site has no label, or can't be read, is held back and listed for a person to check.
- Any food type can have no main protein, such as a cheese chew or a plant-based diet; its label groups are still recorded.
- Plain "gelatin" makes Beef and Pork unclear, like natural flavor.
- When the brand renames a product, record the brand's current name and keep the old one as a search alias.

**Done when:** a file of foods can be reviewed and added in one go, bad or duplicate rows are reported without changing the data, and the result passes `npm run validate:foods`.

**Hand batch (2026-12-08):** 13 of 29 requested treats added from 11 new brands (43 foods). The other 16 are in `heldFoods.json` with why each was held; the checker flags any that look added since. Recheck them before each new batch, and remove one once it is added or confirmed discontinued.

**Open questions:** none. Zod is not needed yet: the checker covers hand-written data. Decide it when the import is built, since one schema could then check imports and type the data.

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
- **Durable data:** Choose reversible local-first storage; keep profiles and food records after reloads; validate required fields and surface save/load failures. Built: the pet profile and photo are saved in the browser (`loadPetProfile`, `savePetProfile`), and so are food records (`loadFoodLog`, `saveFoodLog`). Food records save only the food id, rating, date, and notes; a failed save shows its error where the save happened, with no toast or celebration; development sample entries are never saved and never replace real ones; records stay on one device until the Account Boundary is decided.
- **Core verification:** Verify profile creation, reload persistence, and core food-log flows after storage is added.

## Later

### Pet Photo Framing

**Problem:** pet photos are cropped automatically to the center, so a face near an edge of a tall or wide photo can be cut off.

**System limits:** only the cropped 320px image is saved, in this browser; the original photo is not kept.

**Rules:** framing must work by touch (including pinch), mouse, trackpad, and keyboard. It applies wherever a pet photo can be changed, and leaving without saving keeps the previous photo.

**Done when:** a user can position and zoom a chosen photo so the pet's face is framed as they want, on phone and desktop, and the saved avatar matches what they saw.

**Open questions:** should the original be kept so a photo can be reframed later? Is a library worth adding for gestures?

### Foods Missing From the Data (undecided)

**Problem:** a food that is not in the data cannot be logged.

**System limits:** foods typed in by users bring typos, duplicates, and wrong types, with no label facts. A request that is reviewed first needs somewhere to be sent, which depends on the Account Boundary.

**Rules:** an entry never holds its own product facts, and growing the data comes first.

**Done when:** it is decided whether missing foods need more than growing the data, and the app matches that decision.

**Open questions:** are custom foods wanted at all, or is a reviewed request enough?

### Sensitivity Matches

**Problem:** the profile lists a pet's sensitivities and foods record what they list or could hide, but nothing connects them.

**System limits:** only the common sensitivities are recorded for foods. Custom entries, such as Duck, cannot be matched to `contains`, and two foods still need a label check.

**Rules:** never imply that a food is free of something, or safe. Tell "lists it" apart from "could hide it".

**Done when:** someone choosing a food learns whether it lists or could hide one of their pet's sensitivities, and what could not be checked.

**Open questions:** how should custom sensitivities and unchecked labels be treated?

### Other

- **Reminder, treat icons:** the fish, cookie, star, bone, and drumstick icons tried for the save celebration are cute; look for other places in the app to use them.
- **First-time pet setup:** a new user creates a pet profile through its own onboarding flow, separate from editing. Done when a new user can reach a usable profile with only the required fields, and skip the rest. Open question: does this wait for account creation?
- **Breed, sex, and spayed/neutered:** record these on the pet profile if the app will use them, for example to surface breed-specific foods. Open questions: how to handle mixed or unknown breeds, and what each field would change in the app.
- Review the planned system dark theme after the light foundation is clean.
- Add automated tests when records or persistence introduce behavior that needs regression coverage.
- Relevant Reminders / Watchlist (Optional)
  -- Short, food-specific notes like "Check stomach reaction after salmon topper" or "Reorder freeze-dried treats"—replacing leftover unrelated placeholders.
  -- Why it matters: A small checklist or reminder strip is helpful only when tied to the pet's food routine. Keeping it tight helps you practice scope restraint—knowing what to cut so the food log stays front and center.
