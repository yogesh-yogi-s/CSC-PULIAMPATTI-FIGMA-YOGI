import { useTitle } from '../lib/hooks';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';

export function NotFound({ message = 'This page took a wrong turn.' }: { message?: string }) {
  useTitle('Not found · CSC Puliampatti');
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
