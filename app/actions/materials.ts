'use server'

import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function createMaterial(formData: FormData) {
  const name = formData.get('name') as string;
  const price = parseFloat(formData.get('price') as string);
  const quantity = parseFloat(formData.get('quantity') as string);
  const unitId = parseInt(formData.get('unitId') as string);
  const url = formData.get('url') as string | null;

  if (!name || isNaN(price) || isNaN(quantity) || isNaN(unitId)) {
    throw new Error('Invalid data');
  }

  await db.rawMaterial.create({
    data: {
      name,
      price,
      quantity,
      unitId,
      url: url || null,
    },
  });

  revalidatePath('/materials');
}

export async function updateMaterial(id: number, formData: FormData) {
  const name = formData.get('name') as string;
  const price = parseFloat(formData.get('price') as string);
  const quantity = parseFloat(formData.get('quantity') as string);
  const unitId = parseInt(formData.get('unitId') as string);
  const url = formData.get('url') as string | null;

  if (!name || isNaN(price) || isNaN(quantity) || isNaN(unitId)) {
    throw new Error('Invalid data');
  }

  await db.rawMaterial.update({
    where: { id },
    data: {
      name,
      price,
      quantity,
      unit: {
        connect: { id: unitId },
      },
      url: url || null,
    },
  });

  revalidatePath('/materials');
}

export async function deleteMaterial(id: number) {
  await db.rawMaterial.delete({
    where: { id },
  });
  revalidatePath('/materials');
}
