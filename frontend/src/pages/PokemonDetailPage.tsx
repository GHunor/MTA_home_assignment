import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/errors';
import { Spinner } from '../components/Spinner';
import { TypeChips } from '../components/TypeChips';
import { usePokemonStore } from '../store/pokemonStore';
import { titleCase } from '../utils/format';

/** Profile card of one Pokémon with the Catch / Release button. */
export default function PokemonDetailPage() {
  const { name = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const detail = usePokemonStore((state) => state.details[name]);
  const caught = usePokemonStore((state) => state.caught);
  const pending = usePokemonStore((state) => state.pending);
  const error = usePokemonStore((state) => state.error);
  const { loadDetail, loadCaught, catchPokemon, releasePokemon } = usePokemonStore.getState();

  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    usePokemonStore.setState({ error: null }); // forget an error left over from another page
    loadDetail(name);
    loadCaught();
  }, [name]);

  const isCaught = detail ? caught.some((item) => item.pokemonId === detail.id) : false;

  // Go back to the previous page (its data is cached, so nothing is fetched again).
  const goBack = () => (location.key !== 'default' ? navigate(-1) : navigate('/'));

  const toggleCaught = async () => {
    if (!detail) return;
    setBusy(true);
    setActionError(null);
    try {
      await (isCaught ? releasePokemon : catchPokemon)(detail.id);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <button className="btn btn-ghost" onClick={goBack}>
        ← Back
      </button>

      {!detail && pending > 0 && <Spinner />}
      {!detail && pending === 0 && (
        <p className="error" role="alert">
          {error ?? 'We could not load this Pokémon.'}
        </p>
      )}

      {detail && (
        <article className="panel profile">
          {detail.imageUrl ? (
            <img src={detail.imageUrl} alt={titleCase(detail.name)} width={240} height={240} />
          ) : (
            <div className="no-image">No picture available</div>
          )}
          <div className="profile-body">
            <h1>{titleCase(detail.name)}</h1>
            <TypeChips types={detail.types} />
            <dl className="facts">
              <dt>Weight</dt>
              <dd>{detail.weightKg} kg</dd>
              <dt>Height</dt>
              <dd>{detail.heightM} m</dd>
              <dt>Abilities</dt>
              <dd>{detail.abilities.length ? detail.abilities.map(titleCase).join(', ') : 'None'}</dd>
            </dl>
            <button
              className={isCaught ? 'btn btn-release' : 'btn btn-primary'}
              onClick={toggleCaught}
              disabled={busy}
            >
              {busy ? 'Please wait…' : isCaught ? 'Release' : 'Catch'}
            </button>
            {actionError && (
              <p className="error" role="alert">
                {actionError}
              </p>
            )}
          </div>
        </article>
      )}
    </section>
  );
}
