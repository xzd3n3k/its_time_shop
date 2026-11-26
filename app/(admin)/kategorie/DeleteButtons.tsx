'use client';

import ConfirmButton from '@/components/ConfirmButton';
import { deleteCategory, deleteGroup } from './actions';

export function DeleteCategory({ id, disabled }: { id: string; disabled: boolean }) {
  if (disabled) return <span className="text-sm text-muted">Smazat lze jen prázdnou kategorii.</span>;
  return <ConfirmButton onConfirm={() => deleteCategory(id)} label="Smazat kategorii" />;
}

export function DeleteGroup({ id }: { id: string }) {
  return <ConfirmButton onConfirm={() => deleteGroup(id)} label="Smazat" confirmLabel="Smazat podskupinu?" />;
}
