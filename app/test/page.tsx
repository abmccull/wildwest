import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Test Page',
  robots: {
    index: false,
    follow: false,
  },
};

export default function TestPage() {
  return (
    <div>
      <h1>Test Page</h1>
      <p>If you can see this, the server is working.</p>
    </div>
  );
}
