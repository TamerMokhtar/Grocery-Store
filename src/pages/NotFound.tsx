import { EmptyState } from '../components/ui/Feedback';

export default function NotFound() {
  return (
    <div className="container page">
      <EmptyState emoji="🥔" title="404 – page not found" message="That aisle doesn't exist." action={{ to: '/', label: 'Back to home' }} />
    </div>
  );
}
