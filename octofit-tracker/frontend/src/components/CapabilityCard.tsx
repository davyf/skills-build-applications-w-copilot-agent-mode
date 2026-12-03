import { type ReactNode, useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Props<T> = {
  title: string;
  description: string;
  path: string;
  select: (body: unknown) => T[] | undefined;
  emptyText: string;
  renderItem: (item: T) => ReactNode;
};

type LoadState<T> = { status: 'loading' } | { status: 'error'; message: string } | { status: 'success'; items: T[] };

export function CapabilityCard<T>({ title, description, path, select, emptyText, renderItem }: Props<T>) {
  const [state, setState] = useState<LoadState<T>>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    getJson<unknown>(path)
      .then((body) => active && setState({ status: 'success', items: select(body) ?? [] }))
      .catch((error: unknown) => active && setState({ status: 'error', message: error instanceof Error ? error.message : 'Unknown error' }));
    return () => {
      active = false;
    };
  }, [path, select]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {state.status === 'loading' && <p role="status">Loading {title.toLowerCase()}…</p>}
        {state.status === 'error' && <div className="alert alert-danger" role="alert">Unable to load {title.toLowerCase()}: {state.message}</div>}
        {state.status === 'success' && state.items.length === 0 && <p className="text-muted">{emptyText}</p>}
        {state.status === 'success' && state.items.length > 0 && (
          <ul className="list-group">
            {state.items.map((item, index) => <li className="list-group-item" key={index}>{renderItem(item)}</li>)}
          </ul>
        )}
      </div>
    </section>
  );
}
