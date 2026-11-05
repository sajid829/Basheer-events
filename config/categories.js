/**
 * Categories Configuration
 * Defines the 6 core categories for Guntur Flowers and Events.
 * Each category includes an identifier, display name, URL slug, description, badge, and default preview image.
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
    coverImage: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=80'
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
    coverImage: 'https://images.unsplash.com/photo-1596704017254-9b121068fb31?auto=format&fit=crop&w=900&q=80'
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
    coverImage: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80'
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
    coverImage: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=900&q=80'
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
    coverImage: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=80'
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
    coverImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80'
  }
];

module.exports = categories;
