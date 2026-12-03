import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listCaught } from '../api/backend';
import { getErrorMessage } from '../api/errors';
import { Spinner } from '../components/Spinner';
import { TypeChips } from '../components/TypeChips';
import { TypeSelect } from '../components/TypeSelect';
import { usePokemonStore } from '../store/pokemonStore';
import { CaughtPokemon, SortField, SortOrder } from '../types';
import { titleCase } from '../utils/format';

/** The user's caught Pokémon. Filtering and sorting are done by the backend. */
export default function MyPokemonPage() {
  const types = usePokemonStore((state) => state.types);
  const { loadTypes, releasePokemon } = usePokemonStore.getState();

  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [sortBy, setSortBy] = useState<SortField>('caughtAt');
  const [order, setOrder] = useState<SortOrder>('desc');

  const [items, setItems] = useState<CaughtPokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [releasingId, setReleasingId] = useState<number | null>(null);

  useEffect(() => {
    loadTypes();
  }, []);

  // Ask the backend again whenever a filter or the sorting changes (search is debounced).
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const result = await listCaught({ search, type, sortBy, order });
        if (!cancelled) {
          setItems(result);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, type, sortBy, order]);

  const handleRelease = async (pokemonId: number) => {
    setReleasingId(pokemonId);
    setError(null);
    try {
      await releasePokemon(pokemonId);
      setItems((current) => current.filter((item) => item.pokemonId !== pokemonId));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setReleasingId(null);
    }
  };

  return (
    <section>
      <h1>My Pokémon</h1>

      <div className="toolbar">
        <TypeSelect id="caught-type" value={type} types={types} onChange={setType} />
        <input
          type="search"
          placeholder="Filter by name…"
          aria-label="Filter by name"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select value={sortBy} onChange={(event) => setSortBy(event.target.value as SortField)} aria-label="Sort by">
          <option value="caughtAt">Sort: date caught</option>
          <option value="name">Sort: name</option>
          <option value="pokemonId">Sort: Pokédex number</option>
        </select>
        <button
          className="btn btn-ghost"
          onClick={() => setOrder(order === 'asc' ? 'desc' : 'asc')}
          aria-label={order === 'asc' ? 'Ascending, click for descending' : 'Descending, click for ascending'}
        >
          {order === 'asc' ? '↑ Ascending' : '↓ Descending'}
        </button>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {loading && <Spinner />}

      {!loading && !error && items.length === 0 && (
        <p className="muted">
          Nothing here yet. Open a Pokémon on the <Link to="/">Explore</Link> page and press Catch.
        </p>
      )}

      <ul className="cards">
        {items.map((item) => (
          <li key={item.pokemonId} className="panel card">
            <Link to={`/pokemon/${item.name}`} className="card-link">
              {item.imageUrl ? <img src={item.imageUrl} alt="" width={96} height={96} loading="lazy" /> : <div className="no-image" />}
              <strong>{titleCase(item.name)}</strong>
            </Link>
            <TypeChips types={item.types} />
            <button
              className="btn btn-release"
              onClick={() => handleRelease(item.pokemonId)}
              disabled={releasingId === item.pokemonId}
            >
              Release
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
