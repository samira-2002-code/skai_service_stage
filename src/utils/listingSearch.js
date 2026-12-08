function normalizeText(value) {
  return String(value ?? '').trim().toLocaleLowerCase('fr')
}

export function filterListings(listings, filters) {
  const query = normalizeText(filters.query)
  const minimum = filters.min === '' ? null : Number(filters.min)
  const maximum = filters.max === '' ? null : Number(filters.max)

  return listings.filter((listing) => {
    const searchableText = [
      listing.title,
      listing.category,
      listing.brand,
      listing.reference,
      listing.compatibility,
    ].map(normalizeText).join(' ')

    return (!query || searchableText.includes(query))
      && (!filters.category || listing.category === filters.category)
      && (!filters.brand || listing.brand === filters.brand)
      && (!filters.city || listing.city === filters.city)
      && (!filters.condition || listing.condition === filters.condition)
      && (minimum === null || listing.price >= minimum)
      && (maximum === null || listing.price <= maximum)
  })
}

export function sortListings(listings, sort) {
  return [...listings].sort((first, second) => {
    if (sort === 'price-asc') return first.price - second.price
    if (sort === 'price-desc') return second.price - first.price
    return new Date(second.date).getTime() - new Date(first.date).getTime()
  })
}
