# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Confeitaria Pro is a Brazilian bakery cost calculator web application built with React, TypeScript, and Vite. It's a subscription-based SaaS that helps confectionery businesses calculate recipe costs, markup, and selling prices with detailed profit analysis.

## Development Commands

```bash
# Install dependencies
npm install

# Start development server (runs on http://localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Architecture

### Authentication & Authorization

The app uses a role-based authentication system with two roles:
- **admin**: Full access to user management dashboard
- **client**: Access to recipe cost calculator

**Default Admin Credentials** (defined in [utils.ts:111-116](utils.ts#L111-L116)):
- Email/Username: `admin`
- Password: `82645440`

**Auth Flow**:
1. Login via [Login.tsx](components/Login.tsx)
2. First-time users go through [FirstAccess.tsx](components/FirstAccess.tsx) to set permanent password
3. Session persistence via `sessionStorage` (key: `confeitaria_auth`)

### Data Storage Pattern

Uses **LocalStorage as a simulated database** ([utils.ts:101-166](utils.ts#L101-L166)):
- `confeitaria_users_v2`: User accounts and subscriptions
- `confeitaria_recipes_v2`: User-specific saved recipes

The `db` object in [utils.ts](utils.ts) provides CRUD operations. All recipes are linked to specific users via `userId` field.

### State Management

[App.tsx](App.tsx) is the root component that manages:
- User authentication state
- Recipe/ingredient state
- Theme (dark/light mode)

**Key State Flow**:
1. App checks `sessionStorage` for existing auth on mount ([App.tsx:41-44](App.tsx#L41-L44))
2. Conditional rendering based on user state:
   - No user → `<Login />`
   - First access → `<FirstAccess />`
   - Admin role → `<AdminDashboard />`
   - Client role → Main calculator interface

### Cost Calculation Logic

The core business logic is in [utils.ts](utils.ts):

**Unit Conversion System** ([utils.ts:4-11](utils.ts#L4-L11)):
- Converts all units to base units (kg→g, l→ml) for calculations
- Supported units: `kg`, `g`, `l`, `ml`, `un`, `cx`

**Cost Calculation Flow**:
1. `calculateLineCost()`: Calculates cost per ingredient based on price, amount bought, and amount used
2. `calculateTotals()`: Aggregates total costs and applies default markup multiplier (3.5x)
3. Returns breakdown with fixed percentages:
   - CMV (Cost of Goods Sold): ingredients + direct costs
   - Labor: 30% of selling price
   - Fixed costs: 15%
   - Marketing: 5%
   - Net profit: 20%

### Component Structure

**Main Calculator Components** (client view):
- [IngredientRow.tsx](components/IngredientRow.tsx): Individual ingredient input with unit selection
- [SummaryCard.tsx](components/SummaryCard.tsx): Displays cost breakdown and allows markup adjustment
- [RecipeManager.tsx](components/RecipeManager.tsx): Recipe save/load functionality with user-specific filtering

**Admin Components**:
- [AdminDashboard.tsx](components/AdminDashboard.tsx): Full user/subscription management
  - Create clients with auto-generated temporary passwords
  - Renew subscriptions (adds days to existing endDate if still active)
  - Reset passwords
  - Delete users (requires typing "EXCLUIR" for confirmation)

### Subscription System

Three plans ([types.ts:41](types.ts#L41)):
- `mensal`: 30 days
- `trimestral`: 90 days
- `anual`: 365 days

Subscription status is calculated dynamically based on `endDate` comparison. The admin dashboard shows:
- Active subscriptions
- Subscriptions expiring within 7 days
- Total client count

### Theme System

Dark mode implementation:
- Tailwind's `dark:` variant with class-based switching
- Persisted in `localStorage` (key: `theme`)
- Respects system preference on first load ([App.tsx:47-54](App.tsx#L47-L54))

## Key Files

- [App.tsx](App.tsx): Main application component with auth routing
- [types.ts](types.ts): TypeScript definitions for Ingredient, SavedRecipe, User, Subscription
- [utils.ts](utils.ts): Core business logic, calculations, and localStorage DB operations
- [vite.config.ts](vite.config.ts): Dev server config (port 3000, host 0.0.0.0)

## Important Patterns

### Password Management
- Temporary passwords generated via `generateTempPassword()` ([utils.ts:77-84](utils.ts#L77-L84))
- Password validation requires: 8+ chars, 1 uppercase, 1 lowercase, 1 number ([utils.ts:86-93](utils.ts#L86-L93))
- Users forced to change on first login

### LocalStorage Keys Versioning
Uses `_v2` suffix to force data reset when schema changes. If you modify the User or SavedRecipe types in breaking ways, increment version in [utils.ts:103-104](utils.ts#L103-L104).

### Brazilian Locale
All currency formatting uses `pt-BR` locale and BRL currency ([utils.ts:19-21](utils.ts#L19-L21)). Date formatting also uses Brazilian format.
