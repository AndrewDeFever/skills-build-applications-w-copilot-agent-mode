import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch(() => setError('Unable to load activities'));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Activities</h2>
        {error ? <p role="alert">{error}</p> : null}
        {activities === null && !error ? <p role="status">Loading activities...</p> : null}
        {activities !== null && activities.length === 0 ? <p>No activities yet.</p> : null}
        {activities && activities.length > 0 ? (
          <ul>
            {activities.map((activity, index) => (
              <li key={index}>{activity.type}: {activity.minutes} minutes, {activity.points} points</li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
