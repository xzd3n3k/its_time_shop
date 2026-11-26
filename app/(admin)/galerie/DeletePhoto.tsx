'use client';

import ConfirmButton from '@/components/ConfirmButton';
import { deletePhoto } from './actions';

export default function DeletePhoto({ id }: { id: string }) {
  return <ConfirmButton onConfirm={() => deletePhoto(id)} label="Smazat" confirmLabel="Smazat fotku?" />;
}
