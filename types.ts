
export type Unit = 'kg' | 'g' | 'l' | 'ml' | 'un' | 'cx';

export interface Ingredient {
  id: number;
  name: string;
  price: string | number;
  amountBought: string | number;
  unitBought: Unit;
  amountUsed: string | number;
  unitUsed: Unit;
}

export interface SavedRecipe {
  id: string;
  userId: string; // Linked to specific user
  name: string;
  ingredients: Ingredient[];
  otherCosts: number | string;
  lastUpdated: string;
}

export interface CalculationResult {
  cmv: number;
  multiplier: number;
  sellingPrice: number;
  ingredientsCost: number;
  directCosts: number;
  breakdown: {
    cmvPct: number;
    laborCost: number;
    fixedCost: number;
    marketingCost: number;
    netProfit: number;
  };
}

// --- USER & AUTH TYPES ---

export type UserRole = 'admin' | 'client';
export type SubscriptionPlan = 'mensal' | 'trimestral' | 'anual';
export type SubscriptionStatus = 'ativo' | 'inativo' | 'vencido';

export interface Subscription {
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  startDate: string;
  endDate: string;
}

export interface User {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  phone?: string; // Added phone number
  password?: string; // In a real app this would be a hash
  tempPassword?: string;
  isFirstAccess: boolean;
  subscription?: Subscription;
  createdAt: string;
}
