'use client';

import { MaintenanceScreen } from '@/components/templates/MaintenanceScreen';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <MaintenanceScreen
      title='Something Went Wrong'
      message='This page could not be loaded. Please try again in a moment.'
      showRetry={true}
      onRetry={reset}
      errorDetails={
        process.env.NODE_ENV === 'development' ? error.message : undefined
      }
    />
  );
}
