import { useEffect, useState } from 'react';
import {
  getApiHealth,
  getItems,
  type ApiHealth,
  type Item,
} from '../../shared/api';
import styles from './App.module.css';

export default function App() {
  const [health, setHealth] = useState<ApiHealth>({ status: 'loading' });
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([getApiHealth(), getItems()])
      .then(([apiHealth, apiItems]) => {
        if (!active) return;
        setHealth(apiHealth);
        setItems(apiItems);
      })
      .catch((requestError) => {
        if (!active) return;
        setHealth({ status: 'unavailable' });
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Could not connect to the API.'
        );
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <p className={styles.eyebrow}>React + Express starter</p>
        <h1>Your app is ready to build.</h1>
        <p className={styles.intro}>
          This page checks the Express API and its PostgreSQL connection.
        </p>

        <div className={styles.statusRow}>
          <span>API</span>
          <strong
            className={`${styles.status} ${styles[`status-${health.status}`]}`}
          >
            {health.status}
          </strong>
        </div>
        <div className={styles.statusRow}>
          <span>Database</span>
          <strong
            className={`${styles.status} ${styles[`status-${health.database || 'loading'}`]}`}
          >
            {health.database || 'waiting'}
          </strong>
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <h2>Example items</h2>
        {items.length > 0 ? (
          <ul>
            {items.map((item) => (
              <li key={item.id}>{item.name}</li>
            ))}
          </ul>
        ) : (
          <p className={styles.muted}>
            {health.status === 'loading'
              ? 'Loading the API connection...'
              : 'No items yet. Seed the database to add the example item.'}
          </p>
        )}
      </section>
    </main>
  );
}
