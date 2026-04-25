# DegreeCents — Update Summary

## Files Changed / Added

### New Views
- `Views/Learn/Index.cshtml` — Financial Literacy Hub replacing the Entrepreneur Hub
- `Views/Settings/Index.cshtml` — Full settings page

### Updated Views (emoji removal + sidebar update)
- `Views/Shared/_Layout.cshtml` — Clean navbar, no emojis
- `Views/Shared/_Sidebar.cshtml` — NEW shared partial; SVG icons replace emojis; Learn + Settings links added
- `Views/Dashboard/Index.cshtml`
- `Views/Budget/Index.cshtml`
- `Views/Credit/Index.cshtml`
- `Views/Goals/Index.cshtml`
- `Views/Advisor/Index.cshtml`
- `Views/Home/Index.cshtml`
- `Views/Account/Login.cshtml`
- `Views/Account/Register.cshtml`

### Updated Controller
- `Controllers/Controllers.cs` — Added `LearnController` and `SettingsController`

---

## How to integrate

1. Copy all files from this folder into your existing DegreeCents project, replacing existing files.
2. The sidebar is now a **shared partial** (`_Sidebar.cshtml`). Each view calls:
   `@await Html.PartialAsync("_Sidebar")`
   and sets `ViewBag.ActivePage = "PageName"` to highlight the correct link.
3. No new NuGet packages are required.

---

## What changed

### 1. Learn Page (`/Learn`)
- Replaces the "Entrepreneur Hub" (which was coming in Phase 3) with a fully working Financial Literacy Hub
- 8 in-depth modules: credit score basics, building credit, budgeting 101, banking, tax, emergency funds, investing intro, debt management
- Filter tabs by topic (Credit, Budgeting, Banking, Tax, Savings)
- Click any module card to read the full article inline
- Progress tracking via localStorage — modules are marked "Read" once opened
- All written specifically for South African university students

### 2. Settings Page (`/Settings`)
- **Appearance tab**: Dark/Light mode toggle, font family selector (DM Sans / Georgia / Mono), font size slider
- **Account tab**: Edit name, email, student number, funding type, monthly income, linked bank — all saved to localStorage
- **Security tab**: Change password (with current password verification), view login info, danger zone (delete account)
- **Notifications tab**: Toggle alerts for budget overspend, savings goal milestones, AI tips, credit changes
- **Data tab**: Export transactions as CSV, clear transactions, clear goals, storage usage display

### 3. Emoji Removal
- All emojis removed from nav, sidebar, buttons, and headings across all views
- Replaced with clean SVG icons (Feather Icons style) in the sidebar
- Site remains user-friendly with clear labels, descriptions, and helper text on every section
