import { asc, desc, eq, sql } from 'drizzle-orm';
import { db } from '../../core/db/client';
import { newRowBase, nowIso } from '../../core/db/ids';
import { ColorId } from './color-ids';
import {
  recipeColor,
  recipeComponent,
  recipeFolder,
  recipeFolderTag,
  recipeIngredient,
  recipeRecipe,
  recipeRecipeIngredient,
  recipeRecipeTag,
  recipeStep,
  recipeTag,
  recipeUnit,
  recipeUnitKind,
} from './schema';
import type {
  Color,
  Folder,
  FolderInput,
  Ingredient,
  Recipe,
  RecipeComponent,
  RecipeInput,
  RecipeSummary,
  Tag,
  Unit,
  UnitKind,
} from './types';

// The swap point: services and hooks depend on this interface, never on SQLite.
// The SQLite implementation is below; an HTTP one could replace it.
export interface RecipeRepository {
  /** All recipes with their tags (alphabetical), newest first. */
  listRecipes(): Promise<RecipeSummary[]>;

  /** One recipe with its components (each with its lines and steps, in order) and tags (alphabetical), or null. */
  getRecipe(id: string): Promise<Recipe | null>;

  /**
   * Creates (no `id`) or replaces (`id`) a recipe with all its components, ingredient lines,
   * steps and tags, in one transaction. Ingredient names not yet in the catalog are
   * created in the same transaction (matched by trimmed, case-insensitive name),
   * with `DefaultUnitId` set to the unit of the line that created them (null if
   * that line has no unit). An existing ingredient's default is never changed.
   * Tag names are matched the same way, and missing tags are created. Returns the
   * recipe Id.
   */
  saveRecipe(input: RecipeInput, id?: string): Promise<string>;

  /**
   * Permanently deletes a recipe with its components, ingredient lines, steps and tag links (they
   * cascade). Catalog ingredients are kept. Throws if the recipe does not exist.
   */
  deleteRecipe(id: string): Promise<void>;

  /** The ingredient catalog, alphabetical. For the ingredient picker. */
  listIngredients(): Promise<Ingredient[]>;

  /** Adds an ingredient to the catalog, even if one with the same name exists. */
  createIngredient(name: string, defaultUnitId: string | null): Promise<Ingredient>;

  /** The seeded units, unordered (the UI decides how to sort them). For the unit picker. */
  listUnits(): Promise<Unit[]>;

  /** The seeded unit kinds (Weight, Volume, Count), e.g. to group the unit picker. */
  listUnitKinds(): Promise<UnitKind[]>;

  /** All tags, alphabetical. For the tag picker. */
  listTags(): Promise<Tag[]>;

  /** The seeded colours a tag or folder can have, unordered (the UI decides the order). */
  listColors(): Promise<Color[]>;

  /** All folders with their tag Ids, alphabetical by name. */
  listFolders(): Promise<Folder[]>;

  /**
   * Creates (no `id`) or replaces (`id`) a folder and its tags, in one transaction.
   * Tag Ids must exist. Returns the folder Id. Throws if `id` does not exist.
   */
  saveFolder(input: FolderInput, id?: string): Promise<string>;

  /** Deletes a folder and its tag links. Recipes and tags are kept. Throws if it does not exist. */
  deleteFolder(id: string): Promise<void>;
}

// Recipe_Folder.ColorId is nullable (see schema.ts) but always set by the app.
const colorOrDefault = (colorId: string | null) => colorId ?? ColorId.Blue;

const toUnit = (row: typeof recipeUnit.$inferSelect): Unit => ({
  id: row.id,
  name: row.name,
  abbreviation: row.abbreviation,
  unitKindId: row.unitKindId,
});

const toIngredient = (row: typeof recipeIngredient.$inferSelect): Ingredient => ({
  id: row.id,
  name: row.name,
  defaultUnitId: row.defaultUnitId,
});

const catalogKey = (name: string) => name.trim().toLowerCase();

// Every tag's place in creation order (seeded tags share a CreateDate, so ties go by
// name, then Id). Tags are never deleted, so a tag keeps its place and its colour.
async function tagOrders(): Promise<Map<string, number>> {
  const rows = await db
    .select({ id: recipeTag.id })
    .from(recipeTag)
    .orderBy(asc(recipeTag.createDate), sql`${recipeTag.name} collate nocase`, asc(recipeTag.id));
  return new Map(rows.map((r, i) => [r.id, i]));
}

export const sqliteRecipeRepository: RecipeRepository = {
  async listRecipes() {
    const recipes = await db
      .select({
        id: recipeRecipe.id,
        name: recipeRecipe.name,
        description: recipeRecipe.description,
        servings: recipeRecipe.servings,
      })
      .from(recipeRecipe)
      .orderBy(desc(recipeRecipe.createDate));

    // Every recipe's tags in one query, grouped here.
    const tagRows = await db
      .select({ recipeId: recipeRecipeTag.recipeId, id: recipeTag.id, name: recipeTag.name })
      .from(recipeRecipeTag)
      .innerJoin(recipeTag, eq(recipeRecipeTag.tagId, recipeTag.id))
      .orderBy(sql`${recipeTag.name} collate nocase`);
    const orders = await tagOrders();
    const tagsByRecipe = new Map<string, Tag[]>();
    for (const row of tagRows) {
      const tags = tagsByRecipe.get(row.recipeId) ?? [];
      tags.push({ id: row.id, name: row.name, order: orders.get(row.id) ?? 0 });
      tagsByRecipe.set(row.recipeId, tags);
    }

    return recipes.map((r) => ({ ...r, tags: tagsByRecipe.get(r.id) ?? [] }));
  },

  async getRecipe(id) {
    const [recipe] = await db
      .select({
        id: recipeRecipe.id,
        name: recipeRecipe.name,
        description: recipeRecipe.description,
        servings: recipeRecipe.servings,
      })
      .from(recipeRecipe)
      .where(eq(recipeRecipe.id, id));
    if (!recipe) return null;

    const lineRows = await db
      .select({
        line: recipeRecipeIngredient,
        ingredient: recipeIngredient,
        unit: recipeUnit,
      })
      .from(recipeRecipeIngredient)
      .innerJoin(recipeIngredient, eq(recipeRecipeIngredient.ingredientId, recipeIngredient.id))
      .leftJoin(recipeUnit, eq(recipeRecipeIngredient.unitId, recipeUnit.id))
      .where(eq(recipeRecipeIngredient.recipeId, id));

    const stepRows = await db
      .select({ id: recipeStep.id, text: recipeStep.text, componentId: recipeStep.componentId })
      .from(recipeStep)
      .where(eq(recipeStep.recipeId, id))
      .orderBy(asc(recipeStep.sortOrder));

    const componentRows = await db
      .select({ id: recipeComponent.id, name: recipeComponent.name })
      .from(recipeComponent)
      .where(eq(recipeComponent.recipeId, id))
      .orderBy(asc(recipeComponent.sortOrder));

    const tagRows = await db
      .select({ id: recipeTag.id, name: recipeTag.name })
      .from(recipeRecipeTag)
      .innerJoin(recipeTag, eq(recipeRecipeTag.tagId, recipeTag.id))
      .where(eq(recipeRecipeTag.recipeId, id))
      .orderBy(sql`${recipeTag.name} collate nocase`);

    const orders = await tagOrders();
    const lines = lineRows.map((r) => ({
      componentId: r.line.componentId,
      line: {
        id: r.line.id,
        ingredient: toIngredient(r.ingredient),
        unit: r.unit && toUnit(r.unit),
        quantity: r.line.quantity,
        note: r.line.note,
      },
    }));
    const steps = stepRows.map((s) => ({ componentId: s.componentId, step: { id: s.id, text: s.text } }));

    // No components: one unnamed group holding everything. Otherwise one group per
    // component; a line or step without one (shouldn't happen) joins the first.
    const groups: RecipeComponent[] =
      componentRows.length === 0
        ? [{ id: null, name: '', ingredients: lines.map((l) => l.line), steps: steps.map((s) => s.step) }]
        : componentRows.map((c, index) => {
            const belongs = (componentId: string | null) =>
              componentId === c.id ||
              (index === 0 && !componentRows.some((other) => other.id === componentId));
            return {
              id: c.id,
              name: c.name,
              ingredients: lines.filter((l) => belongs(l.componentId)).map((l) => l.line),
              steps: steps.filter((s) => belongs(s.componentId)).map((s) => s.step),
            };
          });

    return {
      ...recipe,
      components: groups,
      tags: tagRows.map((t) => ({ ...t, order: orders.get(t.id) ?? 0 })),
    };
  },

  async saveRecipe(input, id) {
    return db.transaction(async (tx) => {
      const name = input.name.trim();
      if (!name) throw new Error('A recipe needs a name');

      // 1. The recipe row: insert, or update and clear its lines, steps and tags.
      let recipeId: string;
      if (id === undefined) {
        const base = newRowBase();
        await tx.insert(recipeRecipe).values({
          ...base,
          name,
          description: input.description,
          servings: input.servings,
        });
        recipeId = base.id;
      } else {
        const updated = await tx
          .update(recipeRecipe)
          .set({
            name,
            description: input.description,
            servings: input.servings,
            modifiedDate: nowIso(),
          })
          .where(eq(recipeRecipe.id, id))
          .returning({ id: recipeRecipe.id });
        if (updated.length === 0) throw new Error('Recipe not found');
        recipeId = id;
        await tx.delete(recipeRecipeIngredient).where(eq(recipeRecipeIngredient.recipeId, id));
        await tx.delete(recipeStep).where(eq(recipeStep.recipeId, id));
        await tx.delete(recipeComponent).where(eq(recipeComponent.recipeId, id));
        await tx.delete(recipeRecipeTag).where(eq(recipeRecipeTag.recipeId, id));
      }

      // Components: none (one unnamed entry), or two or more named ones.
      const grouped = input.components.length > 1;
      if (input.components.some((c) => (c.name === null || c.name.trim() === '') === grouped)) {
        throw new Error('Components must all be named, or the recipe must have just one unnamed part');
      }
      const componentIds: (string | null)[] = [];
      for (const [index, component] of input.components.entries()) {
        if (!grouped) {
          componentIds.push(null);
          continue;
        }
        const base = newRowBase();
        await tx.insert(recipeComponent).values({
          ...base,
          recipeId,
          name: (component.name ?? '').trim(),
          sortOrder: index,
        });
        componentIds.push(base.id);
      }

      // 2. Ingredient lines. Look names up in the catalog (matched in JS so the
      // case-insensitive match handles non-ASCII letters too) and create the
      // missing ones, remembering them so a name used twice is created once.
      const catalog = new Map<string, string>();
      const existing = await tx
        .select({ id: recipeIngredient.id, name: recipeIngredient.name })
        .from(recipeIngredient)
        .orderBy(desc(recipeIngredient.createDate)); // oldest wins on a duplicate name
      for (const row of existing) catalog.set(catalogKey(row.name), row.id);

      const lineValues: (typeof recipeRecipeIngredient.$inferInsert)[] = [];
      const lineInputs = input.components.flatMap((c, index) =>
        c.ingredients.map((line) => ({ line, componentId: componentIds[index] })),
      );
      for (const { line, componentId } of lineInputs) {
        const ingredientName = line.ingredientName.trim();
        if (!ingredientName) throw new Error('Every ingredient needs a name');

        const key = catalogKey(ingredientName);
        let ingredientId = catalog.get(key);
        if (ingredientId === undefined) {
          const base = newRowBase();
          await tx.insert(recipeIngredient).values({
            ...base,
            name: ingredientName,
            defaultUnitId: line.unitId,
          });
          ingredientId = base.id;
          catalog.set(key, ingredientId);
        }

        lineValues.push({
          ...newRowBase(),
          recipeId,
          ingredientId,
          unitId: line.unitId,
          quantity: line.quantity,
          note: line.note.trim(),
          componentId,
        });
      }
      if (lineValues.length > 0) await tx.insert(recipeRecipeIngredient).values(lineValues);

      // 3. Steps, in the order given; SortOrder counts within each component.
      const stepValues = input.components.flatMap((c, componentIndex) =>
        c.steps.map((text, index) => ({
          ...newRowBase(),
          recipeId,
          componentId: componentIds[componentIndex],
          sortOrder: index,
          text: text.trim(),
        })),
      );
      if (stepValues.length > 0) await tx.insert(recipeStep).values(stepValues);

      // 4. Tags, by name, matched like ingredient names; missing tags are created.
      const tagIds = new Map<string, string>();
      const existingTags = await tx
        .select({ id: recipeTag.id, name: recipeTag.name })
        .from(recipeTag)
        .orderBy(desc(recipeTag.createDate)); // oldest wins on a duplicate name
      for (const row of existingTags) tagIds.set(catalogKey(row.name), row.id);

      const linkedTagIds = new Set<string>();
      for (const tagName of input.tags) {
        const clean = tagName.trim();
        if (!clean) continue;
        const key = catalogKey(clean);
        let tagId = tagIds.get(key);
        if (tagId === undefined) {
          const base = newRowBase();
          await tx.insert(recipeTag).values({ ...base, name: clean });
          tagId = base.id;
          tagIds.set(key, tagId);
        }
        linkedTagIds.add(tagId);
      }
      const tagLinks = [...linkedTagIds].map((tagId) => ({ ...newRowBase(), recipeId, tagId }));
      if (tagLinks.length > 0) await tx.insert(recipeRecipeTag).values(tagLinks);

      return recipeId;
    });
  },

  async deleteRecipe(id) {
    // Ingredient lines and steps go with it: their foreign keys are ON DELETE CASCADE.
    const deleted = await db
      .delete(recipeRecipe)
      .where(eq(recipeRecipe.id, id))
      .returning({ id: recipeRecipe.id });
    if (deleted.length === 0) throw new Error('Recipe not found');
  },

  async listIngredients() {
    const rows = await db
      .select()
      .from(recipeIngredient)
      .orderBy(sql`${recipeIngredient.name} collate nocase`);
    return rows.map(toIngredient);
  },

  async createIngredient(name, defaultUnitId) {
    const [row] = await db
      .insert(recipeIngredient)
      .values({ ...newRowBase(), name: name.trim(), defaultUnitId })
      .returning();
    return toIngredient(row);
  },

  async listUnits() {
    const rows = await db.select().from(recipeUnit);
    return rows.map(toUnit);
  },

  async listTags() {
    const rows = await db
      .select({ id: recipeTag.id, name: recipeTag.name })
      .from(recipeTag)
      .orderBy(sql`${recipeTag.name} collate nocase`);
    const orders = await tagOrders();
    return rows.map((t) => ({ ...t, order: orders.get(t.id) ?? 0 }));
  },

  async listColors() {
    return db.select({ id: recipeColor.id, name: recipeColor.name }).from(recipeColor);
  },

  async listFolders() {
    const folders = await db
      .select({ id: recipeFolder.id, name: recipeFolder.name, colorId: recipeFolder.colorId })
      .from(recipeFolder)
      .orderBy(sql`${recipeFolder.name} collate nocase`);
    const links = await db
      .select({ folderId: recipeFolderTag.folderId, tagId: recipeFolderTag.tagId })
      .from(recipeFolderTag);
    return folders.map((f) => ({
      ...f,
      colorId: colorOrDefault(f.colorId),
      tagIds: links.filter((l) => l.folderId === f.id).map((l) => l.tagId),
    }));
  },

  async saveFolder(input, id) {
    return db.transaction(async (tx) => {
      const name = input.name.trim();
      if (!name) throw new Error('A folder needs a name');
      const tagIds = [...new Set(input.tagIds)];
      if (tagIds.length === 0) throw new Error('A folder needs at least one tag');

      let folderId: string;
      if (id === undefined) {
        const base = newRowBase();
        await tx.insert(recipeFolder).values({ ...base, name, colorId: input.colorId });
        folderId = base.id;
      } else {
        const updated = await tx
          .update(recipeFolder)
          .set({ name, colorId: input.colorId, modifiedDate: nowIso() })
          .where(eq(recipeFolder.id, id))
          .returning({ id: recipeFolder.id });
        if (updated.length === 0) throw new Error('Folder not found');
        folderId = id;
        await tx.delete(recipeFolderTag).where(eq(recipeFolderTag.folderId, id));
      }

      await tx
        .insert(recipeFolderTag)
        .values(tagIds.map((tagId) => ({ ...newRowBase(), folderId, tagId })));
      return folderId;
    });
  },

  async deleteFolder(id) {
    // Its tag links cascade; recipes and tags are untouched.
    const deleted = await db
      .delete(recipeFolder)
      .where(eq(recipeFolder.id, id))
      .returning({ id: recipeFolder.id });
    if (deleted.length === 0) throw new Error('Folder not found');
  },

  async listUnitKinds() {
    const rows = await db.select().from(recipeUnitKind);
    return rows.map((r) => ({ id: r.id, name: r.name }));
  },
};
