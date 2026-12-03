import { titleCase } from '../utils/format';

interface Props {
  id: string;
  value: string;
  types: string[];
  onChange: (type: string) => void;
}

/** Dropdown of Pokémon types. An empty value means "all types". */
export function TypeSelect({ id, value, types, onChange }: Props) {
  return (
    <select id={id} value={value} onChange={(event) => onChange(event.target.value)} aria-label="Type">
      <option value="">All types</option>
      {types.map((type) => (
        <option key={type} value={type}>
          {titleCase(type)}
        </option>
      ))}
    </select>
  );
}
