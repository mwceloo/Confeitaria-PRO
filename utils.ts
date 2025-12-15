
import { Ingredient, Unit, CalculationResult, User, SavedRecipe } from './types';

export const UNIT_FACTORS: Record<Unit, number> = {
  'kg': 1000,
  'g': 1,
  'l': 1000,
  'ml': 1,
  'un': 1,
  'cx': 1,
};

export const safeParseFloat = (val: string | number): number => {
  if (typeof val === 'number') return val;
  const parsed = parseFloat(val.replace(',', '.'));
  return isNaN(parsed) ? 0 : parsed;
};

export const formatCurrency = (value: number): string => {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

export const formatDate = (dateString: string): string => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('pt-BR');
};

export const calculateLineCost = (item: Ingredient): number => {
  const price = safeParseFloat(item.price);
  const amountBought = safeParseFloat(item.amountBought);
  const amountUsed = safeParseFloat(item.amountUsed);

  const baseBought = amountBought * (UNIT_FACTORS[item.unitBought] || 1);
  const baseUsed = amountUsed * (UNIT_FACTORS[item.unitUsed] || 1);
  
  if (baseBought === 0) return 0;
  
  return (price / baseBought) * baseUsed;
};

export const calculateTotals = (
  ingredients: Ingredient[], 
  directCosts: number | string, 
  multiplier: number | string
): CalculationResult => {
  const ingredientsCost = ingredients.reduce((acc, item) => acc + calculateLineCost(item), 0);
  const safeDirectCosts = safeParseFloat(directCosts);
  const safeMultiplier = safeParseFloat(multiplier) || 3.5;

  const cmv = ingredientsCost + safeDirectCosts;
  const sellingPrice = cmv * safeMultiplier;
  const cmvPct = (cmv / sellingPrice) * 100;
  
  const laborCost = sellingPrice * 0.30;
  const fixedCost = sellingPrice * 0.15;
  const marketingCost = sellingPrice * 0.05;
  const netProfit = sellingPrice * 0.20;

  return {
    cmv,
    multiplier: safeMultiplier,
    sellingPrice,
    ingredientsCost,
    directCosts: safeDirectCosts,
    breakdown: {
      cmvPct,
      laborCost,
      fixedCost,
      marketingCost,
      netProfit
    }
  };
};

// --- AUTH & DB UTILS ---

export const generateTempPassword = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$';
  let pass = '';
  for (let i = 0; i < 10; i++) {
    pass += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pass;
};

export const validatePassword = (password: string): boolean => {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
  );
};

export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

// SIMULATED DATABASE (LocalStorage)
// Updated to v2 to force reset with new admin credentials
const DB_USERS_KEY = 'confeitaria_users_v2';
const DB_RECIPES_KEY = 'confeitaria_recipes_v2';

export const db = {
  init: () => {
    const users = localStorage.getItem(DB_USERS_KEY);
    if (!users) {
      // Create Default Admin
      const admin: User = {
        id: 'admin-001',
        role: 'admin',
        name: 'Administrador',
        email: 'admin', // Login updated to 'admin'
        password: '82645440', // Password updated
        isFirstAccess: false,
        createdAt: new Date().toISOString()
      };
      localStorage.setItem(DB_USERS_KEY, JSON.stringify([admin]));
    }
  },
  
  getUsers: (): User[] => {
    return JSON.parse(localStorage.getItem(DB_USERS_KEY) || '[]');
  },
  
  saveUser: (user: User) => {
    const users = db.getUsers();
    const existingIndex = users.findIndex(u => u.id === user.id);
    if (existingIndex >= 0) {
      users[existingIndex] = user;
    } else {
      users.push(user);
    }
    localStorage.setItem(DB_USERS_KEY, JSON.stringify(users));
  },

  deleteUser: (userId: string) => {
    const users = db.getUsers().filter(u => u.id !== userId);
    localStorage.setItem(DB_USERS_KEY, JSON.stringify(users));
    // Also delete recipes
    const recipes = db.getRecipes().filter(r => r.userId !== userId);
    localStorage.setItem(DB_RECIPES_KEY, JSON.stringify(recipes));
  },

  getRecipes: (): SavedRecipe[] => {
    return JSON.parse(localStorage.getItem(DB_RECIPES_KEY) || '[]');
  },

  saveRecipe: (recipe: SavedRecipe) => {
    const recipes = db.getRecipes();
    const index = recipes.findIndex(r => r.id === recipe.id);
    if (index >= 0) {
      recipes[index] = recipe;
    } else {
      recipes.push(recipe);
    }
    localStorage.setItem(DB_RECIPES_KEY, JSON.stringify(recipes));
  },
  
  deleteRecipe: (recipeId: string) => {
    const recipes = db.getRecipes().filter(r => r.id !== recipeId);
    localStorage.setItem(DB_RECIPES_KEY, JSON.stringify(recipes));
  }
};
