'use client';

import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { toast } from 'sonner';

export function ExportButton() {
  return (
    <Button
      variant='outline'
      onClick={() => toast.success('Ekspor audit log dimulai, file akan dikirim ke email')}
    >
      <Icons.upload className='size-4' />
      Export
    </Button>
  );
}
