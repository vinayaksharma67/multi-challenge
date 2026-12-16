// ===== GK Quiz - combined question bank (all questions, 3 levels) =====
// q = question, options = 4 choices, answer = correct answer text (must match one option),
// alt = other accepted spellings for typing mode, explain = short explanation.
// To add a question, copy one line and change the text.

const GK_QUESTIONS = {
  easy: [
    { q: "Which animal is known as the King of the Jungle?", options: ["Tiger", "Lion", "Elephant", "Bear"], answer: "Lion", alt: [], explain: "The lion is called the King of the Jungle, though it lives mostly in grasslands." },
    { q: "What is the closest star to Earth?", options: ["Sirius", "The Sun", "Polaris", "Vega"], answer: "The Sun", alt: ["Sun"], explain: "The Sun is a star, and it is the closest one to our planet." },
    { q: "How many legs does a spider have?", options: ["6", "8", "10", "4"], answer: "8", alt: ["eight"], explain: "Spiders have eight legs. Insects have six." },
    { q: "Which planet is known as the Red Planet?", options: ["Venus", "Jupiter", "Mars", "Mercury"], answer: "Mars", alt: [], explain: "Mars looks red because of iron oxide (rust) on its surface." },
    { q: "Which gas do plants take in from the air?", options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Helium"], answer: "Carbon dioxide", alt: ["CO2"], explain: "Plants use carbon dioxide to make food with sunlight." },
    { q: "How many continents are there in the world?", options: ["5", "6", "7", "8"], answer: "7", alt: ["seven"], explain: "The seven continents are Asia, Africa, North America, South America, Antarctica, Europe and Australia." },
    { q: "Which is the largest ocean on Earth?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], answer: "Pacific", alt: ["Pacific Ocean"], explain: "The Pacific Ocean is the largest and deepest ocean." },
    { q: "How many days are in a leap year?", options: ["365", "366", "364", "360"], answer: "366", alt: [], explain: "A leap year has one extra day, February 29." },
    { q: "What do bees make?", options: ["Milk", "Honey", "Butter", "Sugar"], answer: "Honey", alt: [], explain: "Bees collect nectar from flowers and turn it into honey." },
    { q: "Which sport uses a shuttlecock?", options: ["Tennis", "Badminton", "Cricket", "Golf"], answer: "Badminton", alt: [], explain: "Badminton is played with a racket and a shuttlecock over a net." },
    { q: "What is the capital of Japan?", options: ["Osaka", "Kyoto", "Tokyo", "Seoul"], answer: "Tokyo", alt: [], explain: "Tokyo has been the capital of Japan since 1868." },
    { q: "Which is the largest planet in our solar system?", options: ["Saturn", "Jupiter", "Neptune", "Earth"], answer: "Jupiter", alt: [], explain: "Jupiter is more than 1,300 times the volume of Earth." },
    { q: "Which chemical symbol stands for oxygen?", options: ["Ox", "O", "Og", "Os"], answer: "O", alt: ["oxygen"], explain: "O is the symbol for oxygen. Og is a different element (oganesson)." },
    { q: "Who is credited with inventing the telephone?", options: ["Thomas Edison", "Alexander Graham Bell", "Nikola Tesla", "Isaac Newton"], answer: "Alexander Graham Bell", alt: ["Graham Bell", "Bell"], explain: "Bell received the first US patent for the telephone in 1876." },
    { q: "Which land animal is the fastest?", options: ["Lion", "Horse", "Cheetah", "Greyhound"], answer: "Cheetah", alt: [], explain: "Cheetahs can reach about 100 km/h in short bursts." },
    { q: "How many players from one team are on the field in football (soccer)?", options: ["9", "10", "11", "12"], answer: "11", alt: ["eleven"], explain: "Each team has 11 players on the field, including the goalkeeper." },
    { q: "Which country is known as the Land of the Rising Sun?", options: ["China", "Japan", "Thailand", "Korea"], answer: "Japan", alt: [], explain: "Japan's name in Japanese means 'origin of the sun'." },
    { q: "Which is the longest bone in the human body?", options: ["Humerus", "Femur", "Tibia", "Spine"], answer: "Femur", alt: ["thigh bone"], explain: "The femur, or thigh bone, is the longest and strongest bone." },
    { q: "What is the currency of the United Kingdom?", options: ["Euro", "Dollar", "Pound sterling", "Franc"], answer: "Pound sterling", alt: ["Pound", "GBP"], explain: "The pound sterling (GBP) is the currency of the UK." },
    { q: "Which organ filters blood to make urine?", options: ["Liver", "Kidney", "Lungs", "Pancreas"], answer: "Kidney", alt: ["kidneys"], explain: "The kidneys filter waste from the blood and produce urine." }
  ],

  medium: [
    { q: "What is the largest organ of the human body?", options: ["Liver", "Brain", "Skin", "Heart"], answer: "Skin", alt: [], explain: "The skin is the largest organ, covering the whole body." },
    { q: "What is the chemical symbol for gold?", options: ["Go", "Gd", "Au", "Ag"], answer: "Au", alt: [], explain: "Au comes from the Latin word 'aurum', which means gold." },
    { q: "Which gas makes up most of Earth's atmosphere?", options: ["Oxygen", "Nitrogen", "Argon", "Hydrogen"], answer: "Nitrogen", alt: [], explain: "About 78 percent of the air is nitrogen." },
    { q: "Who wrote the play 'Romeo and Juliet'?", options: ["Charles Dickens", "Jane Austen", "William Shakespeare", "Mark Twain"], answer: "William Shakespeare", alt: ["Shakespeare"], explain: "Shakespeare wrote Romeo and Juliet in the 1590s." },
    { q: "What is the hardest natural substance?", options: ["Gold", "Iron", "Quartz", "Diamond"], answer: "Diamond", alt: [], explain: "Diamond is the hardest natural material on the Mohs scale." },
    { q: "How many bones does an adult human have?", options: ["186", "206", "226", "256"], answer: "206", alt: [], explain: "Babies are born with more bones, and some fuse as they grow." },
    { q: "Which country hosted the 2016 Summer Olympics?", options: ["China", "Brazil", "Japan", "Greece"], answer: "Brazil", alt: [], explain: "The 2016 Summer Olympics were held in Rio de Janeiro, Brazil." },
    { q: "What is the currency of Japan?", options: ["Won", "Yuan", "Yen", "Ringgit"], answer: "Yen", alt: ["Japanese yen"], explain: "The Japanese yen is the official currency of Japan." },
    { q: "Which metal is liquid at room temperature?", options: ["Mercury", "Lead", "Tin", "Zinc"], answer: "Mercury", alt: [], explain: "Mercury melts at about -39 degrees Celsius, so it is liquid at room temperature." },
    { q: "Which organ pumps blood through the body?", options: ["Lungs", "Kidney", "Heart", "Stomach"], answer: "Heart", alt: [], explain: "The heart pumps blood through blood vessels to the whole body." },
    { q: "Which vitamin does the skin make when it is exposed to sunlight?", options: ["Vitamin A", "Vitamin C", "Vitamin D", "Vitamin K"], answer: "Vitamin D", alt: ["D", "vit d"], explain: "UV light helps the skin produce vitamin D." },
    { q: "Who discovered penicillin in 1928?", options: ["Louis Pasteur", "Alexander Fleming", "Marie Curie", "Robert Koch"], answer: "Alexander Fleming", alt: ["Fleming"], explain: "Fleming noticed that mould killed bacteria in a petri dish." },
    { q: "What is the capital of Canada?", options: ["Toronto", "Montreal", "Vancouver", "Ottawa"], answer: "Ottawa", alt: [], explain: "Many people think Toronto is the capital, but it is Ottawa." },
    { q: "What is the highest mountain above sea level?", options: ["K2", "Kangchenjunga", "Mount Everest", "Makalu"], answer: "Mount Everest", alt: ["Everest"], explain: "Everest is about 8,849 metres above sea level." },
    { q: "Which scientist formulated the three laws of motion?", options: ["Galileo", "Isaac Newton", "Johannes Kepler", "Albert Einstein"], answer: "Isaac Newton", alt: ["Newton"], explain: "Newton published the three laws of motion in 1687." },
    { q: "What is the square root of 144?", options: ["10", "11", "12", "14"], answer: "12", alt: ["twelve"], explain: "12 multiplied by 12 equals 144." },
    { q: "What is the largest hot desert in the world?", options: ["Gobi", "Kalahari", "Sahara", "Arabian"], answer: "Sahara", alt: ["Sahara Desert"], explain: "The Sahara covers most of North Africa." },
    { q: "At what temperature in Celsius does water boil at sea level?", options: ["90", "100", "110", "212"], answer: "100", alt: ["100 degrees"], explain: "Water boils at 100 °C (212 °F) at normal air pressure." },
    { q: "Which blood group is known as the universal donor?", options: ["A+", "AB+", "O-", "B-"], answer: "O-", alt: ["O negative", "O neg", "O minus"], explain: "O negative red blood cells can be given to almost any patient." },
    { q: "What is the most spoken language in Brazil?", options: ["Spanish", "English", "Portuguese", "French"], answer: "Portuguese", alt: [], explain: "Brazil is the only large country in South America where Portuguese is the official language." }
  ],

  hard: [
    { q: "Roughly how fast does light travel in a vacuum?", options: ["300 km per second", "300,000 km per second", "3,000 km per second", "30 million km per second"], answer: "300,000 km per second", alt: ["300000 km per second"], explain: "Light travels about 300,000 kilometres every second." },
    { q: "Which element has the atomic number 1?", options: ["Helium", "Oxygen", "Hydrogen", "Carbon"], answer: "Hydrogen", alt: [], explain: "Hydrogen has one proton, so its atomic number is 1." },
    { q: "Who painted the Mona Lisa?", options: ["Michelangelo", "Raphael", "Leonardo da Vinci", "Vincent van Gogh"], answer: "Leonardo da Vinci", alt: ["Da Vinci"], explain: "Leonardo da Vinci painted the Mona Lisa in the early 1500s." },
    { q: "What is the smallest country in the world by area?", options: ["Monaco", "Vatican City", "San Marino", "Liechtenstein"], answer: "Vatican City", alt: ["Vatican"], explain: "Vatican City is inside Rome and is the smallest independent state." },
    { q: "In which year did World War II end?", options: ["1942", "1944", "1945", "1950"], answer: "1945", alt: [], explain: "World War II ended in 1945 after Germany and Japan surrendered." },
    { q: "What is the capital of Australia?", options: ["Sydney", "Melbourne", "Canberra", "Perth"], answer: "Canberra", alt: [], explain: "Canberra was chosen as the capital as a compromise between Sydney and Melbourne." },
    { q: "Which organ produces insulin?", options: ["Liver", "Pancreas", "Spleen", "Thyroid"], answer: "Pancreas", alt: [], explain: "The pancreas makes insulin, which controls blood sugar." },
    { q: "Which organelle is called the powerhouse of the cell?", options: ["Nucleus", "Ribosome", "Mitochondria", "Golgi body"], answer: "Mitochondria", alt: ["Mitochondrion"], explain: "Mitochondria produce energy (ATP) for the cell." },
    { q: "Which language has the most native speakers?", options: ["English", "Spanish", "Hindi", "Mandarin Chinese"], answer: "Mandarin Chinese", alt: ["Mandarin"], explain: "Mandarin Chinese has the largest number of native speakers." },
    { q: "Who developed the theory of general relativity?", options: ["Isaac Newton", "Albert Einstein", "Galileo Galilei", "Niels Bohr"], answer: "Albert Einstein", alt: ["Einstein"], explain: "Albert Einstein published the theory of general relativity in 1915." },
    { q: "Which metal has the highest melting point?", options: ["Iron", "Platinum", "Tungsten", "Chromium"], answer: "Tungsten", alt: ["wolfram"], explain: "Tungsten melts at about 3,422 °C, the highest of all metals." },
    { q: "Who wrote 'The Wealth of Nations' (1776)?", options: ["Karl Marx", "John Locke", "Adam Smith", "David Ricardo"], answer: "Adam Smith", alt: ["Smith"], explain: "Adam Smith is often called the father of modern economics." },
    { q: "Which treaty formally ended World War I with Germany?", options: ["Treaty of Paris", "Treaty of Versailles", "Treaty of Utrecht", "Treaty of Tordesillas"], answer: "Treaty of Versailles", alt: ["Versailles"], explain: "It was signed in 1919 at the Palace of Versailles near Paris." },
    { q: "In which year did the Berlin Wall fall?", options: ["1987", "1989", "1991", "1993"], answer: "1989", alt: [], explain: "East Germany opened its borders on 9 November 1989." },
    { q: "Which subatomic particle has no electric charge?", options: ["Proton", "Electron", "Neutron", "Positron"], answer: "Neutron", alt: [], explain: "Neutrons are found in the nucleus and carry no charge." },
    { q: "Which is the largest state of India by area?", options: ["Madhya Pradesh", "Maharashtra", "Rajasthan", "Uttar Pradesh"], answer: "Rajasthan", alt: [], explain: "Rajasthan covers about 342,000 square kilometres." },
    { q: "Which mathematician is associated with the theorem a² + b² = c²?", options: ["Euclid", "Pythagoras", "Archimedes", "Fermat"], answer: "Pythagoras", alt: ["Pythagorus"], explain: "The theorem is named after Pythagoras, though others knew it earlier." },
    { q: "What is the SI unit of electrical resistance?", options: ["Volt", "Ampere", "Ohm", "Watt"], answer: "Ohm", alt: ["ohms"], explain: "Resistance is measured in ohms, named after Georg Ohm." },
    { q: "Which Mughal emperor commissioned the Taj Mahal?", options: ["Akbar", "Shah Jahan", "Humayun", "Aurangzeb"], answer: "Shah Jahan", alt: ["Shahjahan"], explain: "Shah Jahan built the Taj Mahal in memory of his wife Mumtaz Mahal." },
    { q: "Which is the most abundant element in the universe?", options: ["Helium", "Oxygen", "Hydrogen", "Carbon"], answer: "Hydrogen", alt: [], explain: "Hydrogen makes up about 75 percent of the normal matter in the universe." }
  ]
};