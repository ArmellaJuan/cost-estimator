'use server'

import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function createProduct(formData: FormData) {
  const name = formData.get('name') as string;
  const ingredientsJson = formData.get('ingredients') as string;
  
  if (!name || !ingredientsJson) {
    throw new Error('Missing fields');
  }

  const ingredients = JSON.parse(ingredientsJson) as { id: number, quantity: number }[];

  await db.product.create({
    data: {
      name,
      ingredients: {
        create: ingredients.map(ing => ({
          rawMaterialId: ing.id,
          quantity: ing.quantity,
        })),
      },
    },
  });

  revalidatePath('/products');
}

export async function updateProduct(productId: number, formData: FormData) {
  const name = formData.get('name') as string;
  const ingredientsJson = formData.get('ingredients') as string;
  
  if (!name || !ingredientsJson) {
    throw new Error('Missing fields');
  }

  const ingredients = JSON.parse(ingredientsJson) as { id: number, quantity: number }[];

  // Delete existing ingredients and create new ones
  await db.product.update({
    where: { id: productId },
    data: {
      name,
      ingredients: {
        deleteMany: {},
        create: ingredients.map(ing => ({
          rawMaterialId: ing.id,
          quantity: ing.quantity,
        })),
      },
    },
  });

  revalidatePath('/products');
}

export async function deleteProduct(id: number) {
  await db.product.delete({
    where: { id },
  });
  revalidatePath('/products');
}
