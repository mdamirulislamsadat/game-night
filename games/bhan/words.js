// Word packs, in families of close words. Each pair is two words close enough
// to confuse: in Mirage mode the crew gets one and the Faker gets the other.
// When a caught Faker has to guess, the list is the secret word's own family
// (street snacks, rice dishes, sweets…), so the clues alone can't give it away.
// Each word is 'English=বাংলা'; the screen shows the player's language.
// Created by S.A.D.A.T.
const W = s => { const [en, bn] = s.split('='); return { en, bn }; };
const F = (...pairs) => pairs.map(pair => pair.map(W));

// pairs: every pair in the pack; family: which family each pair belongs to.
const pack = (id, en, bn, families) => ({
  id, name: { en, bn },
  pairs: families.flat(),
  family: families.flatMap((f, i) => f.map(() => i)),
  families: families.map(f => f.flat()),
});

export const PACKS = [
  pack('deshi-food', 'Deshi Food', 'দেশি খাবার', [
    F(['Fuchka=ফুচকা', 'Chotpoti=চটপটি'], ['Jhalmuri=ঝালমুড়ি', 'Chanachur=চানাচুর'], ['Singara=সিঙ্গারা', 'Samosa=সমুচা'], ['Piyaju=পিঁয়াজু', 'Beguni=বেগুনি']),
    F(['Biryani=বিরিয়ানি', 'Tehari=তেহারি'], ['Kacchi=কাচ্চি', 'Morog Polao=মোরগ পোলাও'], ['Khichuri=খিচুড়ি', 'Polao=পোলাও'], ['Haleem=হালিম', 'Nihari=নেহারি']),
    F(['Rosogolla=রসগোল্লা', 'Chomchom=চমচম'], ['Mishti Doi=মিষ্টি দই', 'Payesh=পায়েস'], ['Jilapi=জিলাপি', 'Amriti=আমৃতি'], ['Bhapa Pitha=ভাপা পিঠা', 'Chitoi Pitha=চিতই পিঠা']),
  ]),
  pack('desh-life', 'Desh Life', 'দেশের জীবন', [
    F(['Rickshaw=রিকশা', 'CNG=সিএনজি'], ['Local Bus=লোকাল বাস', 'Leguna=লেগুনা'], ['Launch=লঞ্চ', 'Ferry=ফেরি'], ['Metro Rail=মেট্রোরেল', 'Train=ট্রেন']),
    F(['Load Shedding=লোডশেডিং', 'Generator=জেনারেটর'], ['Monsoon=বর্ষা', 'Flood=বন্যা'], ['Mosquito Net=মশারি', 'Mosquito Coil=মশার কয়েল'], ['Umbrella=ছাতা', 'Raincoat=রেইনকোট']),
    F(['Gaye Holud=গায়ে হলুদ', 'Bouvat=বৌভাত'], ['Pohela Boishakh=পহেলা বৈশাখ', 'Pohela Falgun=পহেলা ফাল্গুন'], ['Eid Salami=ঈদের সালামি', 'Pocket Money=হাতখরচ'], ['Kurbani Haat=কোরবানির হাট', 'Chand Raat=চাঁদরাত']),
  ]),
  pack('world', 'World Famous', 'বিশ্বজোড়া নাম', [
    F(['Facebook=ফেসবুক', 'Instagram=ইনস্টাগ্রাম'], ['WhatsApp=হোয়াটসঅ্যাপ', 'Messenger=মেসেঞ্জার'], ['YouTube=ইউটিউব', 'TikTok=টিকটক'], ['Google=গুগল', 'ChatGPT=চ্যাটজিপিটি']),
    F(['bKash=বিকাশ', 'Nagad=নগদ'], ['Uber=উবার', 'Pathao=পাঠাও'], ['Daraz=দারাজ', 'Foodpanda=ফুডপান্ডা'], ['KFC=কেএফসি', 'Pizza Hut=পিৎজা হাট']),
    F(['Eiffel Tower=আইফেল টাওয়ার', 'Burj Khalifa=বুর্জ খলিফা'], ['Taj Mahal=তাজমহল', 'Pyramids=পিরামিড'], ['Disneyland=ডিজনিল্যান্ড', 'Fantasy Kingdom=ফ্যান্টাসি কিংডম'], ['Statue of Liberty=স্ট্যাচু অব লিবার্টি', 'Great Wall of China=চীনের মহাপ্রাচীর']),
  ]),
  pack('bhoot', 'Deshi Monsters', 'দেশি ভূতপ্রেত', [
    F(['Petni=পেত্নী', 'Shakchunni=শাকচুন্নি'], ['Mamdo Bhoot=মামদো ভূত', 'Brahmodaitya=ব্রহ্মদৈত্য'], ['Mechho Bhoot=মেছো ভূত', 'Gechho Bhoot=গেছো ভূত'], ['Skondhokata=স্কন্ধকাটা', 'Begho Bhoot=বেঘো ভূত']),
    F(['Nishi=নিশি', 'Boba=বোবা'], ['Jinn=জিন', 'Dainee=ডাইনি'], ['Rakkhosh=রাক্ষস', 'Khokkosh=খোক্কস'], ['Aleya=আলেয়া', 'Kanabhulo=কানাভুলো']),
    F(['Ojha=ওঝা', 'Tantrik=তান্ত্রিক'], ['Tabiz=তাবিজ', 'Pani Pora=পানি পড়া'], ['Haunted House=ভূতুড়ে বাড়ি', 'Old Banyan Tree=পুরোনো বটগাছ'], ['Graveyard=কবরস্থান', 'Cremation Ground=শ্মশান']),
  ]),
  pack('animals', 'Animals', 'পশুপাখি', [
    F(['Cat=বিড়াল', 'Dog=কুকুর'], ['Cow=গরু', 'Goat=ছাগল'], ['Duck=হাঁস', 'Hen=মুরগি'], ['Crow=কাক', 'Pigeon=কবুতর']),
    F(['Tiger=বাঘ', 'Lion=সিংহ'], ['Elephant=হাতি', 'Rhino=গন্ডার'], ['Monkey=বানর', 'Gorilla=গরিলা'], ['Bear=ভালুক', 'Wolf=নেকড়ে']),
    F(['Shark=হাঙর', 'Dolphin=ডলফিন'], ['Hilsa=ইলিশ', 'Rui=রুই'], ['Crocodile=কুমির', 'Turtle=কচ্ছপ'], ['Frog=ব্যাঙ', 'Crab=কাঁকড়া']),
    F(['Mosquito=মশা', 'Fly=মাছি'], ['Owl=পেঁচা', 'Bat=বাদুড়'], ['Snake=সাপ', 'Earthworm=কেঁচো'], ['Cockroach=তেলাপোকা', 'Lizard=টিকটিকি']),
  ]),
  pack('places', 'Places', 'জায়গা', [
    F(['Shopping Mall=শপিং মল', 'Bazaar=বাজার'], ['Restaurant=রেস্টুরেন্ট', 'Food Court=ফুড কোর্ট'], ['Bank=ব্যাংক', 'ATM=এটিএম'], ['Hospital=হাসপাতাল', 'Pharmacy=ফার্মেসি']),
    F(['Airport=বিমানবন্দর', 'Train Station=রেলস্টেশন'], ['Beach=সমুদ্রসৈকত', 'River=নদী'], ["Cox's Bazar=কক্সবাজার", 'Sundarbans=সুন্দরবন'], ['Hotel=হোটেল', 'Resort=রিসোর্ট']),
    F(['Cinema=সিনেমা হল', 'Theatre=নাট্যমঞ্চ'], ['Library=লাইব্রেরি', 'Bookshop=বইয়ের দোকান'], ['Zoo=চিড়িয়াখানা', 'Park=পার্ক'], ['Gym=জিম', 'Playground=খেলার মাঠ']),
  ]),
  pack('home', 'At Home', 'ঘরের জিনিস', [
    F(['TV=টিভি', 'Laptop=ল্যাপটপ'], ['Ceiling Fan=সিলিং ফ্যান', 'Air Conditioner=এসি'], ['Fridge=ফ্রিজ', 'Microwave=মাইক্রোওয়েভ'], ['WiFi Router=ওয়াইফাই রাউটার', 'Phone Charger=ফোনের চার্জার']),
    F(['Pillow=বালিশ', 'Blanket=কম্বল'], ['Sofa=সোফা', 'Bed=খাট'], ['Toothbrush=টুথব্রাশ', 'Comb=চিরুনি'], ['Bucket=বালতি', 'Mug=মগ']),
    F(['Pressure Cooker=প্রেশার কুকার', 'Rice Cooker=রাইস কুকার'], ['Alarm Clock=অ্যালার্ম ঘড়ি', 'Wall Clock=দেয়াল ঘড়ি'], ['Mirror=আয়না', 'Window=জানালা'], ['Rooftop=ছাদ', 'Balcony=বারান্দা']),
  ]),
  pack('pop', 'Pop & Games', 'তারকা আর খেলা', [
    F(['Doraemon=ডোরেমন', 'Shin-chan=শিনচ্যান'], ['Tom & Jerry=টম অ্যান্ড জেরি', 'Mr. Bean=মিস্টার বিন'], ['Meena=মীনা', 'Mithu=মিঠু'], ['Mickey Mouse=মিকি মাউস', 'Donald Duck=ডোনাল্ড ডাক']),
    F(['Spider-Man=স্পাইডারম্যান', 'Superman=সুপারম্যান'], ['Batman=ব্যাটম্যান', 'Joker=জোকার'], ['Harry Potter=হ্যারি পটার', 'Aladdin=আলাদিন'], ['Shah Rukh Khan=শাহরুখ খান', 'Salman Khan=সালমান খান']),
    F(['Messi=মেসি', 'Ronaldo=রোনালদো'], ['Shakib Al Hasan=সাকিব আল হাসান', 'Mashrafe=মাশরাফি'], ['Cricket=ক্রিকেট', 'Football=ফুটবল'], ['World Cup=বিশ্বকাপ', 'Olympics=অলিম্পিক']),
    F(['PUBG=পাবজি', 'Free Fire=ফ্রি ফায়ার'], ['Minecraft=মাইনক্রাফট', 'Roblox=রোবলক্স'], ['Ludo=লুডু', 'Snakes and Ladders=সাপলুডু'], ['Carrom=ক্যারম', 'Chess=দাবা']),
  ]),
  pack('jobs', 'Jobs', 'পেশা', [
    F(['Doctor=ডাক্তার', 'Nurse=নার্স'], ['Dentist=দাঁতের ডাক্তার', 'Eye Doctor=চোখের ডাক্তার'], ['Police Officer=পুলিশ', 'Security Guard=দারোয়ান'], ['Firefighter=ফায়ার সার্ভিসকর্মী', 'Lifeguard=লাইফগার্ড']),
    F(['Teacher=শিক্ষক', 'Principal=প্রধান শিক্ষক'], ['Lawyer=উকিল', 'Judge=বিচারক'], ['Engineer=ইঞ্জিনিয়ার', 'Scientist=বিজ্ঞানী'], ['Banker=ব্যাংকার', 'Accountant=হিসাবরক্ষক']),
    F(['Chef=বাবুর্চি', 'Waiter=ওয়েটার'], ['Farmer=কৃষক', 'Fisherman=জেলে'], ['Tailor=দর্জি', 'Shopkeeper=দোকানদার'], ['Barber=নাপিত', 'Driver=ড্রাইভার']),
  ]),
];
