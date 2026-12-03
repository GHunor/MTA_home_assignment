import { titleCase } from '../utils/format';

/** Small labels such as "Fire" "Flying". */
export function TypeChips({ types }: { types: string[] }) {
  return (
    <ul className="chips">
      {types.map((type) => (
        <li key={type}>{titleCase(type)}</li>
      ))}
    </ul>
  );
}
