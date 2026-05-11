export const CATEGORIES = [
  { id: '1', name: 'Football', icon: '⚽' },
  { id: '2', name: 'Cricket', icon: '🏏' },
  { id: '3', name: 'Badminton', icon: '🏸' },
  { id: '4', name: 'Volleyball', icon: '🏐' },
  { id: '5', name: 'Box Cricket', icon: '🏏' },
];

export const TURFS = [
  {
    id: '1',
    name: 'Kickoff Arena',
    location: 'Madurai East',
    distance: '1.2 km',
    rating: 4.8,
    reviews: 124,
    price: 1200,
    image: 'https://images.unsplash.com/photo-1459865264687-595d652de67e?w=800',
    type: 'Football',
    slots: 8,
    about: 'Premium football turf with FIFA quality grass and floodlights.',
    address: '123 Stadium Road, Madurai East, TN',
    amenities: ['Parking', 'Washroom', 'Flood lights', 'Water', 'Cafe'],
    coordinates: { latitude: 9.9252, longitude: 78.1198 },
  },
  {
    id: '2',
    name: 'Strike Zone',
    location: 'Anna Nagar',
    distance: '2.5 km',
    rating: 4.5,
    reviews: 89,
    price: 1500,
    image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800',
    type: 'Cricket',
    slots: 5,
    about: 'Indoor box cricket facility with high-speed pitch and safety nets.',
    address: '45 Main Street, Anna Nagar, Madurai',
    amenities: ['Parking', 'Washroom', 'Water', 'Seating'],
    coordinates: { latitude: 9.9200, longitude: 78.1300 },
  },
];

export const BOOKINGS = [
  {
    id: 'BK-7829',
    turfName: 'Kickoff Arena',
    date: '12 May 2026',
    time: '06:00 PM - 07:00 PM',
    amount: 1200,
    status: 'Upcoming',
    image: 'https://images.unsplash.com/photo-1459865264687-595d652de67e?w=800',
  },
  {
    id: 'BK-7830',
    turfName: 'Strike Zone',
    date: '10 May 2026',
    time: '04:00 PM - 05:00 PM',
    amount: 1500,
    status: 'Completed',
    image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800',
  },
];

export const NOTIFICATIONS = [
  {
    id: '1',
    title: 'Booking Confirmed!',
    message: 'Your slot at Kickoff Arena is confirmed for 12 May.',
    timestamp: '2 hours ago',
    type: 'confirmation',
  },
];

export const CITIES = [
  'Madurai',
  'Madurai East',
  'Anna Nagar',
  'Trichy',
  'Triplicane',
  'Tirunelveli',
  'Tiruppur',
  'Trivandrum',
  'Chennai',
  'Coimbatore',
  'Salem',
  'Erode',
  'Vellore',
  'Thanjavur',
  'Tuticorin',
  'Nagercoil',
];
