# Bookstore App — Test Plan

**Seed:** `tests/ui/seed.spec.ts`  
**Base URL:** `http://127.0.0.1:5000`  
**Explored by:** Playwright MCP (Planner agent simulation)  
**Date:** Marzo 2026

## Application Overview

The Bookstore App is a web-based store with 50 books. Key features:
- **Book listing** at `/store/books` — title, author(s), categories, inline Add to Cart icon
- **Book detail** at `/store/books/{id}` — summary, pages, authors, categories, ADD TO CART button
- **Categories** at `/store/categories/` — all books grouped by category (Walk, Debate, Congress, Discussion, Say, Once, Ago, Green, Even, Weight)
- **Authors** at `/store/authors/` — all books grouped by author (15 authors)
- **Cart** at `/store/cart/` — item table with quantity/price/subtotal, total, and purchase form
- **Search** — textbox in nav bar + Search button, submits via `?q=` query parameter

---

## Test Scenarios

### 1. Book Listing Page

**Seed:** `tests/ui/seed.spec.ts`

#### 1.1 All Books Are Displayed

**Steps:**
1. Navigate to `/store/books`
2. Wait for heading "All Books" to be visible

**Expected Results:**
- Heading "All Books" is visible
- Book list contains exactly 50 items
- Each item shows: title (as a link), Author(s) label with names, at least one category tag, and an Add to Cart icon

#### 1.2 Book Card Links Navigate to Detail Page

**Steps:**
1. Navigate to `/store/books`
2. Click the title link of the first book ("Remain call anyone")

**Expected Results:**
- URL changes to `/store/books/1`
- Book detail page loads with the same title

#### 1.3 Add to Cart Icon on Listing Page

**Steps:**
1. Navigate to `/store/books`
2. Click the Add to Cart icon (shopping cart image) on the first book

**Expected Results:**
- Toast notification "Book added to cart!" appears
- Cart counter in nav updates from `Cart (0)` to `Cart (1)`

---

### 2. Book Detail Page

**Seed:** `tests/ui/seed.spec.ts`

#### 2.1 Detail Page Shows All Book Information

**Steps:**
1. Navigate to `/store/books/1`

**Expected Results:**
- Book title is displayed as `<h1>`
- Book image is visible
- Summary section is visible with text content
- Pages count is displayed
- Author(s) section lists at least one author
- Categories section lists at least one category
- "ADD TO CART" button is visible
- "< Back to Books" link is visible

#### 2.2 Add to Cart from Detail Page

**Steps:**
1. Navigate to `/store/books/1`
2. Note the current cart count in the nav (should be 0)
3. Click "ADD TO CART"

**Expected Results:**
- Toast notification "Book added to cart!" is visible
- Cart counter in nav increments by 1
- User remains on the same detail page (no redirect)

#### 2.3 Back to Books Link Returns to Listing

**Steps:**
1. Navigate to `/store/books/5`
2. Click "< Back to Books"

**Expected Results:**
- URL returns to `/store/books`
- Heading "All Books" is visible

---

### 3. Search Functionality

**Seed:** `tests/ui/seed.spec.ts`

#### 3.1 Search Returns Matching Results

**Steps:**
1. Navigate to `/store/books`
2. Type "population" in the "Search books..." textbox
3. Click the "Search" button

**Expected Results:**
- Results list is filtered to only books containing "population" in the title
- Books "Population improve full" and "Clearly mean population" appear in results
- Books without "population" in the title are not shown

#### 3.2 Search Is Case-Insensitive

**Steps:**
1. Navigate to `/store/books`
2. Type "POPULATION" (uppercase) in the search box
3. Click "Search"

**Expected Results:**
- Same results as lowercase search — "Population improve full" and "Clearly mean population" appear

#### 3.3 Search With No Matching Results

**Steps:**
1. Navigate to `/store/books`
2. Type "xyznotexistent" in the search box
3. Click "Search"

**Expected Results:**
- No book cards are shown
- An empty state message or empty list is displayed (no results message)

#### 3.4 Empty Search Returns All Books

**Steps:**
1. Navigate to `/store/books`
2. Leave the search box empty
3. Click "Search"

**Expected Results:**
- All 50 books are displayed (same as initial state)

> ⚠️ **Known behavior to verify:** Navigating directly to `/store/books?q=population` shows all 50 books instead of filtered results. The search may only work via the search box UI (JavaScript-triggered), not via direct URL parameter. This should be confirmed and documented as a bug if filtering via URL is expected behavior.

---

### 4. Categories Page

**Seed:** `tests/ui/seed.spec.ts`

#### 4.1 Categories Page Groups Books Correctly

**Steps:**
1. Navigate to `/store/categories/`

**Expected Results:**
- Page shows multiple category headings (Walk, Debate, Congress, Discussion, Say, Once, Ago, Green, Even, Weight)
- Each category heading has a list of books beneath it
- Each book appears under all its associated categories (a book can appear in multiple groups)

#### 4.2 Books in Category Have Working Links

**Steps:**
1. Navigate to `/store/categories/`
2. Click the title of any book under the "Walk" category

**Expected Results:**
- Navigates to the correct book detail page (`/store/books/{id}`)

#### 4.3 Add to Cart From Categories Page

**Steps:**
1. Navigate to `/store/categories/`
2. Click the Add to Cart icon of "National dinner people range" (under Walk category)

**Expected Results:**
- Toast notification "Book added to cart!" appears
- Cart counter increments by 1

---

### 5. Authors Page

**Seed:** `tests/ui/seed.spec.ts`

#### 5.1 Authors Page Groups Books by Author

**Steps:**
1. Navigate to `/store/authors/`

**Expected Results:**
- Page shows multiple author headings (e.g., Michelle Thomas, Daniel Perez, Gary Turner, etc.)
- Each author has a list of their books beneath their name
- At least 15 authors are listed

#### 5.2 Books Under Author Have Correct Author Listed

**Steps:**
1. Navigate to `/store/authors/`
2. Find the section for "Brad Harris"

**Expected Results:**
- Books listed under "Brad Harris" include "Grow whom offer well", "Fill couple soon last game", and "Collection seat else"
- All listed books show "Brad Harris" in their Author(s) field

#### 5.3 Book Link From Authors Page Navigates to Detail

**Steps:**
1. Navigate to `/store/authors/`
2. Click "Grow whom offer well" under Brad Harris

**Expected Results:**
- URL changes to `/store/books/5`
- Detail page shows "Grow whom offer well" as the title

---

### 6. Cart — Adding and Viewing Items

**Seed:** `tests/ui/seed.spec.ts`

#### 6.1 Cart Is Empty on Fresh Session

**Steps:**
1. Navigate to `/store/cart/`

**Expected Results:**
- Heading "Your Cart" is visible
- No book rows appear in the table body
- Cart counter in nav shows `Cart (0)`
- Purchase form is NOT visible (form only appears when cart has items)

#### 6.2 Cart Shows Added Book

**Steps:**
1. Navigate to `/store/books/5` ("Grow whom offer well")
2. Click "ADD TO CART"
3. Wait for response confirmation
4. Click "Cart (1)" in nav

**Expected Results:**
- URL is `/store/cart/`
- Table shows one row with: ID=5, Title="Grow whom offer well", Author="Brad Harris", Quantity=1, Price=$21.34, Subtotal=$21.34
- Total row shows $21.34
- Purchase form is visible below the table

#### 6.3 Adding Multiple Books Accumulates in Cart

**Steps:**
1. Navigate to `/store/books/1`, click ADD TO CART, wait for confirmation
2. Navigate to `/store/books/2`, click ADD TO CART, wait for confirmation
3. Navigate to `/store/books/3`, click ADD TO CART, wait for confirmation
4. Navigate to `/store/cart/`

**Expected Results:**
- Cart table has 3 rows
- Cart counter shows `Cart (3)`
- Total reflects the sum of all 3 book prices

---

### 7. Cart — Removing Items

**Seed:** `tests/ui/seed.spec.ts`

#### 7.1 Delete Button Removes Book From Cart

**Steps:**
1. Add book `/store/books/1` to cart
2. Navigate to `/store/cart/`
3. Click the red trash icon (delete button) on the book row

**Expected Results:**
- The book row disappears from the table
- Cart counter in nav decrements by 1
- If cart becomes empty: purchase form disappears

#### 7.2 Cart Returns to Empty State After All Items Removed

**Steps:**
1. Add one book to cart
2. Navigate to `/store/cart/`
3. Delete the book

**Expected Results:**
- Cart table has no rows
- Cart counter shows `Cart (0)`
- Purchase form is not visible

---

### 8. Cart — Purchase Form

**Seed:** `tests/ui/seed.spec.ts`

#### 8.1 Purchase Form Has All Required Fields

**Steps:**
1. Add any book to cart
2. Navigate to `/store/cart/`
3. Scroll to the Purchase section

**Expected Results:**
- "Purchase" heading (`<h3>`) is visible
- "Email:" text field is visible
- "Address:" text field is visible
- "Credit Card Number:" text field is visible
- "Card Expiration (MM/YY):" text field with `MM/YY` placeholder is visible
- "Card Security Code:" text field is visible
- "Delivery Type:" dropdown with options NORMAL and EXPEDITE is visible
- "Purchase" button is visible

#### 8.2 Purchase Form Delivery Type Options

**Steps:**
1. Add any book to cart
2. Navigate to `/store/cart/`
3. Inspect the Delivery Type dropdown options

**Expected Results:**
- Dropdown contains exactly 2 options: "NORMAL" (default selected) and "EXPEDITE"
- Default selected value is "NORMAL"

#### 8.3 Purchase Button Is Clickable

**Steps:**
1. Add any book to cart
2. Navigate to `/store/cart/`
3. Click "Purchase" without filling any fields

**Expected Results:**
- A response or validation message appears (success or validation error)
- The action does not crash or show a blank page

---

### 9. Navigation

**Seed:** `tests/ui/seed.spec.ts`

#### 9.1 Navigation Links Work From Every Page

**Steps:**
1. Navigate to `/store/books/1` (detail page)
2. Click "Books" in nav
3. Verify → click "Categories"
4. Verify → click "Authors"
5. Verify → click "Cart (N)"

**Expected Results:**
- "Books" → `/store/books`, heading "All Books" visible
- "Categories" → `/store/categories/`, at least one category heading visible
- "Authors" → `/store/authors/`, at least one author heading visible
- "Cart" → `/store/cart/`, heading "Your Cart" visible

#### 9.2 Cart Counter Updates Across Pages

**Steps:**
1. Navigate to `/store/books`
2. Add a book to cart from the listing
3. Navigate to `/store/books/1`
4. Check cart counter

**Expected Results:**
- Cart counter shows `Cart (1)` on all pages after adding, without needing a page refresh

---

## Summary

| # | Scenario | Priority | Type |
|---|---|---|---|
| 1.1 | All 50 books displayed | High | Smoke |
| 1.2 | Book card link navigates to detail | High | Smoke |
| 1.3 | Add to cart icon on listing | High | Functional |
| 2.1 | Detail page shows all book info | High | Functional |
| 2.2 | Add to cart from detail page | High | Functional |
| 2.3 | Back to Books link | Medium | Functional |
| 3.1 | Search returns matching results | High | Functional |
| 3.2 | Search is case-insensitive | Medium | Functional |
| 3.3 | Search with no results | Medium | Edge Case |
| 3.4 | Empty search returns all books | Medium | Edge Case |
| 4.1 | Categories page groups books | High | Functional |
| 4.2 | Category book links work | Medium | Functional |
| 4.3 | Add to cart from categories | Medium | Functional |
| 5.1 | Authors page groups books | High | Functional |
| 5.2 | Author section shows correct books | Medium | Functional |
| 5.3 | Author book link navigates to detail | Medium | Functional |
| 6.1 | Cart is empty on fresh session | High | Functional |
| 6.2 | Cart shows added book with correct data | High | Functional |
| 6.3 | Multiple books accumulate in cart | High | Functional |
| 7.1 | Delete button removes book | High | Functional |
| 7.2 | Cart returns to empty state | Medium | Functional |
| 8.1 | Purchase form has all fields | High | Functional |
| 8.2 | Delivery type dropdown options | Medium | Functional |
| 8.3 | Purchase button is clickable | Medium | Functional |
| 9.1 | Navigation links from all pages | High | Smoke |
| 9.2 | Cart counter updates across pages | High | Functional |
