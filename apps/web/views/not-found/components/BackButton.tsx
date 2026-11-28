'use client';

import { useRouter } from 'next/navigation';

/**
 * Returns to the previous page. Visitors who opened the missing URL directly have no history in this
 * tab, so they go home instead of leaving the site.
 */
export default function BackButton() {
  const router = useRouter();

  function goBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  }

  return (
    <button
      type="button"
      onClick={goBack}
      className="min-h-11 rounded-full border border-line bg-surface px-5 py-2 font-medium transition-colors hover:bg-brand-soft"
    >
      Go back
    </button>
  );
}
