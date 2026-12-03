import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Spinner } from '../components/Spinner';
import { TypeSelect } from '../components/TypeSelect';
import { usePokemonStore } from '../store/pokemonStore';
import { titleCase } from '../utils/format';

/** Main screen: type dropdown, name search, "only caught" checkbox and the list of Pokémon. */
export default function HomePage() {
  const { types, allPokemon, byType, caught, filters, pending, error } = usePokemonStore();
  const { loadTypes, loadAllPokemon, loadByType, loadCaught, setFilters, showMore } = usePokemonStore.getState();

  // Each loader skips the request when the data is already cached, so coming back is instant.
  useEffect(() => {
    usePokemonStore.setState({ error: null }); // forget an error left over from another page
    loadTypes();
    loadAllPokemon();
    loadCaught();
  }, []);

  useEffect(() => {
    if (filters.type) loadByType(filters.type);
  }, [filters.type]);

  const caughtNames = useMemo(() => new Set(caught.map((item) => item.name)), [caught]);

  const matches = useMemo(() => {
    const source = filters.type ? byType[filters.type] ?? [] : allPokemon;
    const query = filters.search.trim().toLowerCase().replace(/\s+/g, '-');
    return source.filter(
      (pokemon) => pokemon.name.includes(query) && (!filters.caughtOnly || caughtNames.has(pokemon.name)),
    );
  }, [allPokemon, byType, caughtNames, filters.type, filters.search, filters.caughtOnly]);

  const visible = matches.slice(0, filters.visibleCount);

  return (
    <section>
      <h1>Explore Pokémon</h1>

      <div className="toolbar">
        <TypeSelect id="type" value={filters.type} types={types} onChange={(type) => setFilters({ type })} />
        <input
          type="search"
          placeholder="Search by name…"
          aria-label="Search by name"
          value={filters.search}
          onChange={(event) => setFilters({ search: event.target.value })}
        />
        <label className="check">
          <input
            type="checkbox"
            checked={filters.caughtOnly}
            onChange={(event) => setFilters({ caughtOnly: event.target.checked })}
          />
          Only my caught
        </label>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {pending > 0 && <Spinner />}

      {pending === 0 && !error && matches.length === 0 && <p className="muted">No Pokémon match these filters.</p>}

      <ul className="name-grid">
        {visible.map((pokemon) => {
          const isCaught = caughtNames.has(pokemon.name);
          return (
            <li key={pokemon.name}>
              <Link className={isCaught ? 'name-link caught' : 'name-link'} to={`/pokemon/${pokemon.name}`}>
                {titleCase(pokemon.name)}
                {isCaught && <span className="sr-only"> (caught)</span>}
              </Link>
            </li>
          );
        })}
      </ul>

      {matches.length > visible.length && (
        <button className="btn btn-ghost more" onClick={showMore}>
          Show more ({matches.length - visible.length} left)
        </button>
      )}
    </section>
  );
}
