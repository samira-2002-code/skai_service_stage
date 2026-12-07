function normalizeMoroccanPhone(phone) {
  if (typeof phone !== 'string') return null
  const compactPhone = phone.trim().replace(/[\s().-]/g, '')

  if (/^\+212[5-7]\d{8}$/.test(compactPhone)) return compactPhone.slice(1)
  if (/^212[5-7]\d{8}$/.test(compactPhone)) return compactPhone
  if (/^0[5-7]\d{8}$/.test(compactPhone)) return `212${compactPhone.slice(1)}`

  return null
}

export function getMoroccanContactLinks(phone) {
  const normalizedPhone = normalizeMoroccanPhone(phone)
  if (!normalizedPhone) return { telHref: null, whatsappHref: null }

  const isMobile = /^212[67]\d{8}$/.test(normalizedPhone)

  return {
    telHref: `tel:+${normalizedPhone}`,
    whatsappHref: isMobile ? `https://wa.me/${normalizedPhone}` : null,
  }
}

export function getValidEmailHref(email) {
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return null
  return `mailto:${email.trim()}`
}
