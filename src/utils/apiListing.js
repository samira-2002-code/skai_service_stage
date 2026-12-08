const conditionLabels = {
  new: 'Neuf',
  used: 'Occasion',
  refurbished: 'Reconditionné',
}

export function mapApiListing(listing) {
  return {
    ...listing,
    price: Number(listing.price),
    category: listing.category?.name || 'Autre',
    condition: conditionLabels[listing.condition] || listing.condition,
    seller: listing.shop?.name || 'Vendeur',
    isPro: true,
    date: listing.created_at,
    image: listing.images?.[0]?.url || '/no-image.svg',
    images: listing.images?.length ? listing.images.map((image) => image.url) : ['/no-image.svg'],
  }
}
