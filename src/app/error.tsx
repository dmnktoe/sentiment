'use client';

import { MaintenanceScreen } from '@/components/templates/MaintenanceScreen';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isCMSError =
    error.message.startsWith('CMS ') ||
    error.message.includes('Failed to fetch');

  if (isCMSError) {
    return (
      <MaintenanceScreen
        title='Service Temporarily Unavailable'
        message='We are experiencing technical difficulties with our content delivery system. Our team is working to restore service as quickly as possible.'
        showRetry={true}
        onRetry={reset}
        errorDetails={
          process.env.NODE_ENV === 'development' ? error.message : undefined
        }
      />
    );
  }

  // Generic error fallback
  return (
    <MaintenanceScreen
      title='Something Went Wrong'
      message='An unexpected error occurred. Please try again or contact support if the problem persists.'
      showRetry={true}
      onRetry={reset}
      errorDetails={
        process.env.NODE_ENV === 'development' ? error.message : undefined
      }
    />
  );
}
