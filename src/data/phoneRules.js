// Reglas de formato de número CELULAR por país (sin el indicativo).
// El "pattern" valida el número tal como lo escribe el usuario
// (solo dígitos, sin espacios — eso ya lo garantiza PhoneInput).
export const phoneRules = {
  CO: { pattern: /^3\d{9}$/, example: '3001234567', hint: 'Debe empezar por 3 y tener 10 dígitos.' },
  US: { pattern: /^[2-9]\d{9}$/, example: '2025551234', hint: 'Debe tener 10 dígitos.' },
  CA: { pattern: /^[2-9]\d{9}$/, example: '4165551234', hint: 'Debe tener 10 dígitos.' },
  PR: { pattern: /^[2-9]\d{9}$/, example: '7875551234', hint: 'Debe tener 10 dígitos.' },
  MX: { pattern: /^\d{10}$/, example: '5512345678', hint: 'Debe tener 10 dígitos.' },
  AR: { pattern: /^\d{10,11}$/, example: '91123456789', hint: 'Debe tener 10 u 11 dígitos.' },
  BR: { pattern: /^\d{10,11}$/, example: '11987654321', hint: 'Debe tener 10 u 11 dígitos.' },
  CL: { pattern: /^9\d{8}$/, example: '912345678', hint: 'Debe empezar por 9 y tener 9 dígitos.' },
  PE: { pattern: /^9\d{8}$/, example: '912345678', hint: 'Debe empezar por 9 y tener 9 dígitos.' },
  EC: { pattern: /^9\d{8}$/, example: '912345678', hint: 'Debe empezar por 9 y tener 9 dígitos.' },
  VE: { pattern: /^4\d{9}$/, example: '4121234567', hint: 'Debe empezar por 4 y tener 10 dígitos.' },
  BO: { pattern: /^[67]\d{7}$/, example: '71234567', hint: 'Debe empezar por 6 o 7 y tener 8 dígitos.' },
  PY: { pattern: /^9\d{8}$/, example: '981234567', hint: 'Debe empezar por 9 y tener 9 dígitos.' },
  UY: { pattern: /^9\d{7}$/, example: '91234567', hint: 'Debe empezar por 9 y tener 8 dígitos.' },
  PA: { pattern: /^\d{8}$/, example: '61234567', hint: 'Debe tener 8 dígitos.' },
  CR: { pattern: /^\d{8}$/, example: '81234567', hint: 'Debe tener 8 dígitos.' },
  GT: { pattern: /^\d{8}$/, example: '51234567', hint: 'Debe tener 8 dígitos.' },
  HN: { pattern: /^\d{8}$/, example: '91234567', hint: 'Debe tener 8 dígitos.' },
  SV: { pattern: /^\d{8}$/, example: '71234567', hint: 'Debe tener 8 dígitos.' },
  NI: { pattern: /^\d{8}$/, example: '81234567', hint: 'Debe tener 8 dígitos.' },
  DO: { pattern: /^[2-9]\d{9}$/, example: '8091234567', hint: 'Debe tener 10 dígitos.' },
  CU: { pattern: /^5\d{7}$/, example: '51234567', hint: 'Debe empezar por 5 y tener 8 dígitos.' },
  ES: { pattern: /^[67]\d{8}$/, example: '612345678', hint: 'Debe empezar por 6 o 7 y tener 9 dígitos.' },
  GB: { pattern: /^7\d{9}$/, example: '7911123456', hint: 'Debe empezar por 7 y tener 10 dígitos.' },
  FR: { pattern: /^[67]\d{8}$/, example: '612345678', hint: 'Debe empezar por 6 o 7 y tener 9 dígitos.' },
  DE: { pattern: /^1[5-7]\d{8,9}$/, example: '15123456789', hint: 'Debe empezar por 15, 16 o 17.' },
  IT: { pattern: /^3\d{8,9}$/, example: '3123456789', hint: 'Debe empezar por 3 y tener 9-10 dígitos.' },
  PT: { pattern: /^9\d{8}$/, example: '912345678', hint: 'Debe empezar por 9 y tener 9 dígitos.' },
  NL: { pattern: /^6\d{8}$/, example: '612345678', hint: 'Debe empezar por 6 y tener 9 dígitos.' },
  CH: { pattern: /^7\d{8}$/, example: '781234567', hint: 'Debe empezar por 7 y tener 9 dígitos.' },
  CN: { pattern: /^1\d{10}$/, example: '13123456789', hint: 'Debe empezar por 1 y tener 11 dígitos.' },
  JP: { pattern: /^\d{9,10}$/, example: '9012345678', hint: 'Debe tener 9-10 dígitos.' },
  KR: { pattern: /^10\d{7,8}$/, example: '1012345678', hint: 'Debe empezar por 10 y tener 9-10 dígitos.' },
  IN: { pattern: /^[6-9]\d{9}$/, example: '9812345678', hint: 'Debe empezar por 6-9 y tener 10 dígitos.' },
  AU: { pattern: /^4\d{8}$/, example: '412345678', hint: 'Debe empezar por 4 y tener 9 dígitos.' },
  RU: { pattern: /^9\d{9}$/, example: '9123456789', hint: 'Debe empezar por 9 y tener 10 dígitos.' },
  ZA: { pattern: /^[678]\d{8}$/, example: '712345678', hint: 'Debe empezar por 6, 7 u 8 y tener 9 dígitos.' },
  AE: { pattern: /^5\d{8}$/, example: '501234567', hint: 'Debe empezar por 5 y tener 9 dígitos.' },
};

export function validatePhoneNumber(iso, number) {
  if (!number) return { valid: false, message: 'El teléfono es obligatorio.' };
  const rule = phoneRules[iso];
  if (!rule) return { valid: true }; // país sin regla específica: no bloqueamos el formato
  if (!rule.pattern.test(number)) {
    return { valid: false, message: `Número inválido. ${rule.hint} Ej: ${rule.example}` };
  }
  return { valid: true };
}
