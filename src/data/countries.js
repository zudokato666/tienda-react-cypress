// Lista de países con su código telefónico (indicativo).
// No es exhaustiva (195 países), pero cubre Latinoamérica completa
// y los países con más presencia global — suficiente para un
// selector de teléfono internacional funcional.
export const countries = [
  { iso: 'CO', name: 'Colombia', code: '+57' },
  { iso: 'US', name: 'Estados Unidos', code: '+1' },
  { iso: 'MX', name: 'México', code: '+52' },
  { iso: 'AR', name: 'Argentina', code: '+54' },
  { iso: 'BR', name: 'Brasil', code: '+55' },
  { iso: 'CL', name: 'Chile', code: '+56' },
  { iso: 'PE', name: 'Perú', code: '+51' },
  { iso: 'EC', name: 'Ecuador', code: '+593' },
  { iso: 'VE', name: 'Venezuela', code: '+58' },
  { iso: 'BO', name: 'Bolivia', code: '+591' },
  { iso: 'PY', name: 'Paraguay', code: '+595' },
  { iso: 'UY', name: 'Uruguay', code: '+598' },
  { iso: 'PA', name: 'Panamá', code: '+507' },
  { iso: 'CR', name: 'Costa Rica', code: '+506' },
  { iso: 'GT', name: 'Guatemala', code: '+502' },
  { iso: 'HN', name: 'Honduras', code: '+504' },
  { iso: 'SV', name: 'El Salvador', code: '+503' },
  { iso: 'NI', name: 'Nicaragua', code: '+505' },
  { iso: 'DO', name: 'República Dominicana', code: '+1' },
  { iso: 'CU', name: 'Cuba', code: '+53' },
  { iso: 'PR', name: 'Puerto Rico', code: '+1' },
  { iso: 'ES', name: 'España', code: '+34' },
  { iso: 'CA', name: 'Canadá', code: '+1' },
  { iso: 'GB', name: 'Reino Unido', code: '+44' },
  { iso: 'FR', name: 'Francia', code: '+33' },
  { iso: 'DE', name: 'Alemania', code: '+49' },
  { iso: 'IT', name: 'Italia', code: '+39' },
  { iso: 'PT', name: 'Portugal', code: '+351' },
  { iso: 'NL', name: 'Países Bajos', code: '+31' },
  { iso: 'CH', name: 'Suiza', code: '+41' },
  { iso: 'CN', name: 'China', code: '+86' },
  { iso: 'JP', name: 'Japón', code: '+81' },
  { iso: 'KR', name: 'Corea del Sur', code: '+82' },
  { iso: 'IN', name: 'India', code: '+91' },
  { iso: 'AU', name: 'Australia', code: '+61' },
  { iso: 'RU', name: 'Rusia', code: '+7' },
  { iso: 'ZA', name: 'Sudáfrica', code: '+27' },
  { iso: 'AE', name: 'Emiratos Árabes Unidos', code: '+971' },
];

export function findCountry(code) {
  return countries.find((c) => c.code === code) || countries[0];
}

export function findCountryByIso(iso) {
  return countries.find((c) => c.iso === iso) || countries[0];
}
