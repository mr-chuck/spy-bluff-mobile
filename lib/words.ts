const WORDS = {
  "Fruits": ["Apple", "Banana", "Orange", "Strawberry", "Mango", "Watermelon", "Grape", "Pineapple", "Cherry", "Blueberry", "Coconut", "Peach", "Lemon", "Lime", "Kiwi"],
  "Animals": ["Lion", "Tiger", "Elephant", "Giraffe", "Zebra", "Penguin", "Eagle", "Dolphin", "Whale", "Bear", "Wolf", "Fox", "Rabbit", "Deer", "Monkey"],
  "Countries": ["Japan", "Brazil", "Canada", "India", "Australia", "Germany", "France", "Mexico", "Italy", "Spain", "Turkey", "Thailand", "Egypt", "Greece", "Netherlands"],
  "Sports": ["Basketball", "Soccer", "Tennis", "Golf", "Swimming", "Volleyball", "Baseball", "Cricket", "Boxing", "Cycling", "Skiing", "Surfing", "Rugby", "Archery", "Gymnastics"],
  "Food": ["Pizza", "Sushi", "Tacos", "Burger", "Pasta", "Salad", "Soup", "Steak", "Chicken", "Fish", "Rice", "Bread", "Cheese", "Chocolate", "Ice Cream"],
  "Technology": ["Computer", "Smartphone", "Laptop", "Tablet", "Camera", "Drone", "Robot", "Artificial Intelligence", "Virtual Reality", "Blockchain", "Internet", "Satellite", "Microchip", "Battery", "Solar Panel"],
  "Movies": ["Avatar", "Inception", "Titanic", "The Matrix", "Jurassic Park", "Star Wars", "Avengers", "Interstellar", "Gladiator", "Jaws", "E.T.", "The Shining", "Pulp Fiction", "Forrest Gump", "The Godfather"],
  "Places": ["Beach", "Mountain", "Forest", "Desert", "City", "Village", "Lake", "Island", "River", "Valley", "Canyon", "Waterfall", "Volcano", "Castle", "Temple"],
  "Occupations": ["Doctor", "Teacher", "Engineer", "Lawyer", "Chef", "Musician", "Astronaut", "Detective", "Architect", "Pilot", "Nurse", "Actor", "Writer", "Scientist", "Farmer"],
  "Vehicles": ["Car", "Bicycle", "Train", "Airplane", "Boat", "Motorcycle", "Bus", "Helicopter", "Submarine", "Rocket", "Truck", "Van", "Ambulance", "Fire Truck", "Taxi"],
  "Music": ["Opera", "Jazz", "Rock", "Pop", "Classical", "Hip-Hop", "Country", "Blues", "Reggae", "Electronic", "Metal", "Folk", "Soul", "Funk", "Punk"],
  "Nature": ["Ocean", "Sky", "Storm", "Rainbow", "Sunset", "Snow", "Wind", "Lightning", "Cloud", "Star", "Moon", "Sun", "Fire", "Ice", "Earthquake"],
  "Pop Culture": ["Disney", "Marvel", "Harry Potter", "Pokémon", "Game of Thrones", "Friends", "Breaking Bad", "The Office", "Netflix", "YouTube", "TikTok", "Instagram", "Twitter", "Facebook", "Snapchat"],
  "Everyday Objects": ["Chair", "Table", "Door", "Window", "Mirror", "Lamp", "Bed", "Sofa", "Desk", "Carpet", "Picture", "Clock", "Key", "Scissors", "Pencil"],
  "Drinks": ["Coffee", "Tea", "Water", "Milk", "Juice", "Soda", "Beer", "Wine", "Whiskey", "Vodka", "Rum", "Tequila", "Champagne", "Smoothie", "Lemonade"]
};

export type Category = keyof typeof WORDS;

export const CATEGORIES: Category[] = Object.keys(WORDS) as Category[];

export function getRandomWord(): { word: string; category: Category } {
  const categories = Object.keys(WORDS) as Category[];
  const category = categories[Math.floor(Math.random() * categories.length)];
  const words = WORDS[category];
  const word = words[Math.floor(Math.random() * words.length)];
  return { word, category };
}

export function getWordHint(category: Category): string {
  const hints: Record<Category, string> = {
    "Fruits": "Something you can eat",
    "Animals": "A living creature",
    "Countries": "A place on the map",
    "Sports": "A physical activity or competition",
    "Food": "Something you can eat",
    "Technology": "Modern innovation",
    "Movies": "Something you watch",
    "Places": "A location",
    "Occupations": "A job or profession",
    "Vehicles": "Something with wheels or wings",
    "Music": "A genre or style of sound",
    "Nature": "Something in the natural world",
    "Pop Culture": "Something trending or famous",
    "Everyday Objects": "Something you use daily",
    "Drinks": "Something you consume"
  };
  return hints[category] || "Something related to " + category.toLowerCase();
}
