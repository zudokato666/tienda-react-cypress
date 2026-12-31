import { countries } from '../../data/countries';
import { validatePhoneNumber } from '../../data/phoneRules';

/**
 * Input de teléfono internacional: selector de país (por ISO, no por
 * indicativo, ya que varios países comparten el mismo código como +1)
 * + campo de número que solo acepta dígitos. Valida el formato según
 * las reglas específicas del país elegido (ej. Colombia debe empezar
 * por 3 y tener 10 dígitos).
 */
export default function PhoneInput({ countryIso, number, onCountryChange, onNumberChange, disabled }) {
  const selected = countries.find((c) => c.iso === countryIso) || countries[0];
  const validation = validatePhoneNumber(countryIso, number);

  return (
    <div>
      <div style={{ display: 'flex', gap: 8 }}>
        <select
          value={countryIso}
          onChange={(e) => onCountryChange(e.target.value)}
          disabled={disabled}
          style={{ flex: '0 0 46%' }}
        >
          {countries.map((c) => (
            <option key={c.iso} value={c.iso}>
              {c.name} ({c.code})
            </option>
          ))}
        </select>
        <input
          type="tel"
          inputMode="numeric"
          value={number}
          onChange={(e) => onNumberChange(e.target.value.replace(/\D/g, ''))}
          placeholder={selected.code + ' ' + '3001234567'}
          disabled={disabled}
          style={{ flex: 1 }}
        />
      </div>
      {!validation.valid && (
        <div className="admin-field-error" style={{ marginTop: 6 }}>
          {validation.message}
        </div>
      )}
    </div>
  );
}
