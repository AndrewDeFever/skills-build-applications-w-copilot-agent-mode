import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Workout = { title: string; reason?: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Workout[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const userEmail = 'mona@example.com';
    getJson<{ suggestions: Workout[] }>(`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`)
      .then((data) => setSuggestions(data.suggestions))
      .catch(() => setError('Unable to load workout suggestions'));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Workout suggestions</h2>
        {error ? <p role="alert">{error}</p> : null}
        {suggestions === null && !error ? <p role="status">Loading workout suggestions...</p> : null}
        {suggestions !== null && suggestions.length === 0 ? <p>No workout suggestions available.</p> : null}
        {suggestions && suggestions.length > 0 ? (
          <ul>
            {suggestions.map((workout, index) => (
              <li key={index}>{workout.title}{workout.reason ? ` - ${workout.reason}` : ''}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
