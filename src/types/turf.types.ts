export interface Turf {
  id: string;
  name: string;
  location: string;
  distance: string;
  rating: number;
  reviews: number;
  price: number;
  image: string;
  type: string;
  slots: number;
  about: string;
  address: string;
  amenities: string[];
  coordinates: {
    latitude: number;
    longitude: number;
  };
}

export interface Booking {
  id: string;
  turfName: string;
  date: string;
  time: string;
  amount: number;
  status: 'Upcoming' | 'Completed' | 'Cancelled';
  image: string;
}

export interface Slot {
  id: string;
  time: string;
  price: number;
  isAvailable: boolean;
  offerLabel?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  image: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'confirmation' | 'offer' | 'reminder' | 'announcement';
  isRead?: boolean;
}
