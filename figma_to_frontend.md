# FIGMA_TO_FRONTEND_GUIDE.md

## Purpose

Use this guide to convert an existing Figma design into a working frontend that closely matches the approved design.

**Important:** The Figma design is already created. Do not redesign it or invent a new UI. First inspect the Figma file using the available Figma MCP tools, understand the screens and reusable elements, then implement the frontend in the existing project.

---

## 1. Inspect the existing frontend project

Before writing code:

- Inspect the project folders, framework, dependencies and existing pages.
- Identify the routing, styling system, component structure and design conventions.
- Check existing reusable components, icons, fonts and assets.
- Understand how the application currently handles data, APIs, forms and navigation.
- Reuse the existing setup. Do not replace working project configuration unnecessarily.

## 2. Analyse the Figma design

Use the available Figma MCP tools to inspect the actual Figma file, pages, frames and selected nodes.

Analyse each screen and record:

- Page and screen names.
- Frame dimensions and layout.
- Header, sidebar, navigation and content sections.
- Component hierarchy and reusable components.
- Spacing, padding, gaps and alignment.
- Colours, typography, font sizes and weights.
- Borders, radii, shadows and backgrounds.
- Buttons, inputs, dropdowns, tables, cards, modals and menus.
- Icons, illustrations, images and other assets.
- Responsive behaviour and variants, if designed.
- Interactions and navigation between screens.

Inspect relevant components and variants rather than relying only on screenshots. If a design detail is unclear, inspect the Figma node or ask before guessing.

## 3. Collect and organize design assets

Before implementing the screens, identify and collect the assets used by the design.

- Export or retrieve the required images, illustrations, logos and icons from Figma.
- Keep the original visual assets where possible; do not replace them with unrelated icons or images.
- Organize assets in the project's existing public/assets or equivalent folder.
- Use clear, consistent filenames.
- Check asset dimensions and formats.
- Identify fonts and configure them correctly.
- For icons, prefer the supplied SVG assets when available.
- Convert SVG icons into reusable TSX icon components when that is appropriate for the project. Keep each icon component in a clear location and preserve its appearance.
- Do not manually recreate an icon if the original Figma asset can be exported.
- Avoid embedding large base64 assets directly in components.

Create an asset list that maps each Figma asset to its frontend filename and intended use.

## 4. Create a design reference

Before building pages, record the design values found in Figma:

- Colour palette.
- Typography and font weights.
- Spacing scale.
- Border radius.
- Shadows.
- Breakpoints or responsive frame sizes.
- Common component sizes.

Store repeated values as reusable theme variables, CSS variables or design tokens according to the existing project's styling approach.

Do not invent values when they can be read from Figma. If a value is unavailable, use a consistent choice and identify it as an assumption.

## 5. Plan reusable frontend components

Identify common UI elements across the Figma screens.

Examples:

- App layout.
- Header and sidebar.
- Navigation items.
- Buttons.
- Form fields.
- Dropdowns.
- Cards.
- Tables.
- Dialogs and modals.
- Tabs.
- Badges.
- Pagination.
- Empty, loading and error states.

Build reusable components where the design repeats. Keep page-specific content in page components and shared UI in the project's component folders.

Do not create a separate component for every small element unless reuse or clarity requires it.

## 6. Implement the screens

Implement the frontend in a clear order:

1. Set up the design tokens, fonts and assets.
2. Build the shared application layout.
3. Build reusable components.
4. Implement each page using its Figma frame as the reference.
5. Add routing and navigation.
6. Add responsive behaviour.
7. Connect forms, buttons and other interactions.
8. Connect APIs and real data where required.

Use the existing framework and conventions. Keep components readable and avoid placing an entire application in one large TSX file.

## 7. Match the Figma design accurately

Compare the implementation with the corresponding Figma frame.

Verify:

- Overall page layout and dimensions.
- Alignment and spacing.
- Colours and typography.
- Component sizes and proportions.
- Icons and images.
- Borders, shadows and corner radii.
- Text content and hierarchy.
- Scroll behaviour and overflow.
- Responsive layout.

Do not use random margins, arbitrary colours or substitute assets just to make the page look close. Use the inspected Figma values and assets.

## 8. Implement functionality

A visual design is not complete until its interactions work.

Check the Figma prototype and requirements for:

- Navigation and links.
- Buttons and actions.
- Forms and validation.
- Search, filters and sorting.
- Tabs, dropdowns and menus.
- Dialogs and confirmation flows.
- Tables and pagination.
- Loading, empty, success and error states.

Do not invent backend behaviour. If an API is not available, use a clearly separated temporary mock and document what must later be connected.

## 9. Verify the frontend

After implementation:

- Run the project and check every implemented screen.
- Compare each screen with its matching Figma frame.
- Test different viewport sizes.
- Check navigation and interactive elements.
- Check console errors and failed network requests.
- Check image, icon and font loading.
- Check forms, validation and API error states.
- Check keyboard navigation and basic accessibility.
- Run available lint, type-check, build and test commands.
- Fix visual differences and functional issues.

Do not claim a screen matches Figma without comparing it.

## 10. Final report

When the work is complete, report:

- Figma pages and frames inspected.
- Screens implemented.
- Reusable components created.
- Assets and TSX icon components added.
- Routes and interactions implemented.
- APIs or mock data used.
- Responsive behaviour checked.
- Tests and build commands actually run.
- Remaining differences, assumptions or incomplete work.

---

## Master Prompt for Cursor

Read and follow `FIGMA_TO_FRONTEND_GUIDE.md`.

The UI has already been designed in Figma. I want you to implement that existing design in this frontend project as accurately as possible.

Follow these steps:

1. Inspect the existing frontend project and understand its framework, folders, routing, styling and components.
2. Use the available Figma MCP tools to analyse the actual Figma file, pages, frames, components, variants, styles and prototype interactions.
3. Inspect every relevant screen and identify its layout, spacing, colours, typography, dimensions and responsive behaviour.
4. Collect the required images, logos, SVGs, icons and fonts from Figma. Save them in the correct project asset folders. Create reusable TSX icon components for SVG icons when appropriate.
5. Prepare a list of Figma screens and map each one to the frontend page that must be implemented.
6. Identify shared components and design tokens before implementing pages.
7. Present the screen analysis, asset plan, component plan and implementation order.
8. Implement the frontend using the existing project structure and conventions.
9. Match the Figma design. Do not redesign, replace assets unnecessarily or invent UI elements.
10. Implement the interactions shown in the design and connect real APIs where available.
11. Test all screens, routes, interactions, responsive layouts and error states.
12. Compare the finished frontend against the Figma frames and correct visual differences.
13. Run the available lint, type-check, build and test commands.
14. Report completed screens, created components/assets, tests and anything still incomplete.

Important:
- Inspect Figma through the available MCP tools; do not rely only on a screenshot if node and component details are available.
- Do not assume the Figma file structure or node IDs. Discover them from the connected file.
- Do not overwrite existing project code or configuration unnecessarily.
- Do not create duplicate components or duplicate assets.
- Do not use placeholder icons or images when the original Figma assets are available.
- Do not leave buttons or interactions non-functional without clearly reporting them.
- Do not claim pixel accuracy without checking the implementation against the design.
- If Figma access or a required asset is unavailable, explain what is missing instead of inventing it.

**Figma file or link:**
[Provide the Figma file link or identify the connected Figma file.]

**Frontend project:**
[Describe the frontend project or ask the assistant to inspect the opened repository.]

**Screens to implement:**
[All screens, or list the screens to implement first.]
