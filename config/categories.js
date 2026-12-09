/**
 * Categories Configuration
 * Defines the 6 core categories for Guntur Flowers and Events.
 * Cover images are resolved dynamically from the newest uploaded photo in each category,
 * falling back to /images/placeholder.svg when a category has no photos yet.
 */

const categories = [
  {
    id: 'flowers',
    name: 'Flowers',
    slug: 'flowers',
    tagline: 'Fresh Loose Flowers & Puja Essentials',
    description: 'Fresh daily loose flowers, rose petals, marigold (banthi), jasmine (mallepuvvu), and traditional devotional offerings sourced fresh every morning.',
    badge: 'Fresh Daily',
    icon: '🌸',
    accentColor: '#1e3a8a',
    coverImage: '/images/placeholder.svg'
  },
  {
    id: 'hair-decoration',
    name: 'Hair Decoration',
    slug: 'hair-decoration',
    tagline: 'Bridal Poola Jada & Floral Venis',
    description: 'Exquisite South Indian bridal poola jada, fragrant jasmine venis, rose petal hair crowns, and modern floral braids handcrafted for brides and traditional functions.',
    badge: 'Bridal Specials',
    icon: '✨',
    accentColor: '#0f2b48',
    coverImage: '/images/placeholder.svg'
  },
  {
    id: 'wedding-garlands',
    name: 'Wedding Garlands',
    slug: 'wedding-garlands',
    tagline: 'Royal Pellikoduku & Pellikoothuru Malas',
    description: 'Traditional and designer wedding malas, rose petal twist garlands, lotus bud garlands, orchid royal garlands, and lightweight reception malas.',
    badge: 'Royal Handcrafted',
    icon: '💐',
    accentColor: '#1a365d',
    coverImage: '/images/placeholder.svg'
  },
  {
    id: 'bouquet',
    name: 'Bouquet',
    slug: 'bouquet',
    tagline: 'Modern Hand-Tied Fresh Bouquets',
    description: 'Artfully designed presentation bouquets with fresh red roses, exotic lilies, orchids, and baby\'s breath for birthdays, anniversaries, graduations, and VIP welcomes.',
    badge: 'Artisan Crafted',
    icon: '🌹',
    accentColor: '#2563eb',
    coverImage: '/images/placeholder.svg'
  },
  {
    id: 'birthday-decorations',
    name: 'Birthday Decorations',
    slug: 'birthday-decorations',
    tagline: 'Festive Stage & Backdrop Arrangements',
    description: 'Vibrant birthday stages, ring backdrops with organic balloon & flower arches, half-saree function setups, cradle ceremonies, and custom themed decorations.',
    badge: 'Party Themes',
    icon: '🎉',
    accentColor: '#0284c7',
    coverImage: '/images/placeholder.svg'
  },
  {
    id: 'wedding-decoration',
    name: 'Wedding Decoration',
    slug: 'wedding-decoration',
    tagline: 'Grand Mandapam & Reception Stages',
    description: 'Breathtaking Kalyana Mandapam setups, traditional pellipandiri, grand floral entrance arches, pathway pillars, reception floral walls, and temple wedding designs.',
    badge: 'Grand Events',
    icon: '💍',
    accentColor: '#1e40af',
    coverImage: '/images/placeholder.svg'
  }
];

module.exports = categories;
