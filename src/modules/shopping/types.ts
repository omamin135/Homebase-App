// Plain domain types for the Shopping module. No framework or database imports.

export type ShoppingItem = {
  id: string;
  name: string;
  /** Free text such as "2 lb". Empty when not given. */
  quantity: string;
  /** Where to get it. Empty when not given. */
  note: string;
  /** In the cart. */
  isChecked: boolean;
};

/** What the repository saves for an item. Checked state is set separately. */
export type ShoppingItemInput = {
  name: string;
  quantity: string;
  note: string;
};

/** Raw form values, as typed. The service validates and tidies them. */
export type ShoppingItemFormValues = ShoppingItemInput;

export type ShoppingItemFormErrors = {
  name?: string;
};

export type SaveItemResult =
  | { status: 'saved'; id: string }
  | { status: 'invalid'; errors: ShoppingItemFormErrors };

/** The list split into what is left to buy and what is already in the cart. */
export type ShoppingListView = {
  toBuy: ShoppingItem[];
  inCart: ShoppingItem[];
};
