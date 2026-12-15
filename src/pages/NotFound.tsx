import { useSeo } from '../lib/seo';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';

export function NotFound({ message = 'This page took a wrong turn.' }: { message?: string }) {
  useSeo({
    title: 'Page not found · CSC Computer Education Puliampatti',
    description: 'Return to CSC Computer Education Puliampatti home page or browse all 19 computer courses.',
    path: '/404',
    robots: 'noindex, nofollow',
  });
  return (
    <main className="page not-found wrap">
      <span className="nf-code" aria-hidden="true">404</span>
      <h1>{message}</h1>
      <p>Head back to the catalog or start again from the home page.</p>
      <div className="nf-actions">
        <Button to="/courses">Browse courses <Icon name="arrow" size={18} /></Button>
        <Button to="/" variant="ghost">Home</Button>
      </div>
    </main>
  );
}
