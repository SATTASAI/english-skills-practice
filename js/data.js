// คลังเนื้อหา — แก้/เพิ่มได้ที่ไฟล์นี้ไฟล์เดียว
// คำศัพท์/ประโยค เขียนรูปแบบ "อังกฤษ|ไทย|ภาพ(emoji)" คั่นแต่ละรายการด้วย ;
// บทอ่าน d = ความยาก 1 ง่าย, 2 กลาง, 3 ยาก
window.CONTENT = {
  p13: {
    name: "ป.1–3",
    topics: [
      { id: "animals", name: "สัตว์", icon: "🐾", words: "cat|แมว|🐱; dog|สุนัข|🐶; bird|นก|🐦; fish|ปลา|🐟; cow|วัว|🐮; pig|หมู|🐷; duck|เป็ด|🦆; rabbit|กระต่าย|🐰; elephant|ช้าง|🐘; monkey|ลิง|🐒; horse|ม้า|🐴; chicken|ไก่|🐔; frog|กบ|🐸; tiger|เสือ|🐯; bear|หมี|🐻; lion|สิงโต|🦁" },
      { id: "fruits", name: "ผลไม้", icon: "🍎", words: "apple|แอปเปิล|🍎; banana|กล้วย|🍌; orange|ส้ม|🍊; mango|มะม่วง|🥭; grapes|องุ่น|🍇; watermelon|แตงโม|🍉; pineapple|สับปะรด|🍍; lemon|มะนาว|🍋; strawberry|สตรอว์เบอร์รี|🍓; coconut|มะพร้าว|🥥; cherry|เชอร์รี|🍒; peach|ลูกพีช|🍑" },
      { id: "colors", name: "สี", icon: "🎨", words: "red|สีแดง|🟥; blue|สีน้ำเงิน|🟦; green|สีเขียว|🟩; yellow|สีเหลือง|🟨; black|สีดำ|⬛; white|สีขาว|⬜; purple|สีม่วง|🟪; brown|สีน้ำตาล|🟫; pink|สีชมพู|🩷; gray|สีเทา|🩶" },
      { id: "numbers", name: "ตัวเลข", icon: "🔢", words: "one|หนึ่ง|1️⃣; two|สอง|2️⃣; three|สาม|3️⃣; four|สี่|4️⃣; five|ห้า|5️⃣; six|หก|6️⃣; seven|เจ็ด|7️⃣; eight|แปด|8️⃣; nine|เก้า|9️⃣; ten|สิบ|🔟" },
      { id: "body", name: "ร่างกาย", icon: "🖐️", words: "eye|ตา|👁️; ear|หู|👂; nose|จมูก|👃; mouth|ปาก|👄; hand|มือ|✋; foot|เท้า|🦶; hair|ผม|💇; teeth|ฟัน|🦷; leg|ขา|🦵; arm|แขน|💪; tongue|ลิ้น|👅" },
      { id: "school", name: "ของใช้ในโรงเรียน", icon: "🎒", words: "book|หนังสือ|📕; pencil|ดินสอ|✏️; pen|ปากกา|🖊️; bag|กระเป๋า|🎒; ruler|ไม้บรรทัด|📏; scissors|กรรไกร|✂️; crayon|สีเทียน|🖍️; notebook|สมุด|📓; chair|เก้าอี้|🪑; paper|กระดาษ|📄" },
      { id: "family", name: "ครอบครัว", icon: "👨‍👩‍👧", words: "mother|แม่|👩; father|พ่อ|👨; baby|เด็กทารก|👶; boy|เด็กผู้ชาย|👦; girl|เด็กผู้หญิง|👧; grandmother|ยาย/ย่า|👵; grandfather|ตา/ปู่|👴; family|ครอบครัว|👨‍👩‍👧" },
      { id: "nature", name: "ธรรมชาติ", icon: "🌳", words: "sun|ดวงอาทิตย์|☀️; moon|ดวงจันทร์|🌙; star|ดาว|⭐; tree|ต้นไม้|🌳; flower|ดอกไม้|🌸; rain|ฝน|🌧️; cloud|เมฆ|☁️; rainbow|รุ้งกินน้ำ|🌈; sea|ทะเล|🌊; mountain|ภูเขา|⛰️; river|แม่น้ำ|🏞️; snow|หิมะ|❄️" },
      { id: "home", name: "บ้านและของเล่น", icon: "🏠", words: "house|บ้าน|🏠; door|ประตู|🚪; bed|เตียง|🛏️; ball|ลูกบอล|⚽; kite|ว่าว|🪁; teddy bear|ตุ๊กตาหมี|🧸; doll|ตุ๊กตา|🪆; car|รถยนต์|🚗; bus|รถบัส|🚌; boat|เรือ|⛵; cup|ถ้วย|☕; box|กล่อง|📦" },
      { id: "food", name: "อาหารและเครื่องดื่ม", icon: "🍞", words: "bread|ขนมปัง|🍞; egg|ไข่|🥚; milk|นม|🥛; water|น้ำ|💧; rice|ข้าว|🍚; cake|เค้ก|🍰; ice cream|ไอศกรีม|🍦; candy|ลูกอม|🍬; cookie|คุกกี้|🍪; juice|น้ำผลไม้|🧃; pizza|พิซซ่า|🍕; soup|ซุป|🍲" }
    ],
    sentences: "This is a cat.|นี่คือแมว|🐱; I like apples.|ฉันชอบแอปเปิล|🍎; It is red.|มันเป็นสีแดง|🟥; I have two eyes.|ฉันมีตาสองข้าง|👀; The sun is hot.|ดวงอาทิตย์ร้อน|☀️; I can run.|ฉันวิ่งได้|🏃; Good morning.|สวัสดีตอนเช้า|🌅; Thank you.|ขอบคุณ|🙏; How are you?|คุณสบายดีไหม|🙂; I am fine.|ฉันสบายดี|😊; This is my mother.|นี่คือแม่ของฉัน|👩; I see a bird.|ฉันเห็นนก|🐦; I am a boy.|ฉันเป็นเด็กผู้ชาย|👦; I am a girl.|ฉันเป็นเด็กผู้หญิง|👧; Sit down, please.|เชิญนั่งลง|🪑; Stand up, please.|เชิญยืนขึ้น|🧍; Open your book.|เปิดหนังสือของเธอ|📖; Close the door.|ปิดประตู|🚪; I like bananas.|ฉันชอบกล้วย|🍌; The cat is black.|แมวสีดำ|🐈‍⬛; I have a red ball.|ฉันมีลูกบอลสีแดง|🔴; This is my bag.|นี่คือกระเป๋าของฉัน|🎒; The dog can swim.|สุนัขว่ายน้ำได้|🐕; It is a big elephant.|มันเป็นช้างตัวใหญ่|🐘; I can see a rainbow.|ฉันมองเห็นรุ้งกินน้ำ|🌈; My hair is black.|ผมของฉันสีดำ|💇; Wash your hands.|ล้างมือของเธอ|🧼; Goodbye, teacher.|ลาก่อนค่ะ/ครับ คุณครู|👋; What is this?|นี่คืออะไร|❓; It is a pencil.|มันคือดินสอ|✏️; What color is it?|มันสีอะไร|🎨; I have three books.|ฉันมีหนังสือสามเล่ม|📚; I love my family.|ฉันรักครอบครัวของฉัน|👨‍👩‍👧; The bird can fly.|นกบินได้|🕊️; I drink milk.|ฉันดื่มนม|🥛; I eat bread.|ฉันกินขนมปัง|🍞; Happy birthday!|สุขสันต์วันเกิด|🎂; Let's play ball.|มาเล่นบอลกันเถอะ|⚽; It is raining.|ฝนกำลังตก|🌧️; The frog is green.|กบสีเขียว|🐸",
    passages: [
      { d: 1, title: "My Cat", pic: "🐱",
        text: "I have a cat. Its name is Momo. Momo is white. It likes fish. It sleeps on my bed.",
        th: "ฉันมีแมวหนึ่งตัว มันชื่อโมโม่ โมโม่สีขาว มันชอบปลา มันนอนบนเตียงของฉัน",
        questions: [
          { q: "What color is Momo?", th: "โมโม่สีอะไร", choices: ["white", "black", "red"], answer: 0 },
          { q: "What does Momo like?", th: "โมโม่ชอบอะไร", choices: ["rice", "fish", "apples"], answer: 1 },
          { q: "Where does Momo sleep?", th: "โมโม่นอนที่ไหน", choices: ["in the tree", "in the bag", "on my bed"], answer: 2 } ] },
      { d: 1, title: "My School Bag", pic: "🎒",
        text: "This is my bag. It is blue. In my bag, I have two books, a pencil and a ruler.",
        th: "นี่คือกระเป๋าของฉัน มันสีน้ำเงิน ในกระเป๋ามีหนังสือสองเล่ม ดินสอหนึ่งแท่ง และไม้บรรทัดหนึ่งอัน",
        questions: [
          { q: "What color is the bag?", th: "กระเป๋าสีอะไร", choices: ["red", "blue", "green"], answer: 1 },
          { q: "How many books are in the bag?", th: "ในกระเป๋ามีหนังสือกี่เล่ม", choices: ["two", "three", "one"], answer: 0 },
          { q: "What else is in the bag?", th: "ในกระเป๋ามีอะไรอีก", choices: ["a cat", "an apple", "a ruler"], answer: 2 } ] },
      { d: 1, title: "My Family", pic: "👨‍👩‍👧",
        text: "This is my family. My father is tall. My mother is kind. I have a baby sister. We love each other.",
        th: "นี่คือครอบครัวของฉัน พ่อของฉันตัวสูง แม่ของฉันใจดี ฉันมีน้องสาวตัวเล็ก เรารักกัน",
        questions: [
          { q: "Who is tall?", th: "ใครตัวสูง", choices: ["father", "mother", "baby sister"], answer: 0 },
          { q: "Who is kind?", th: "ใครใจดี", choices: ["father", "mother", "baby sister"], answer: 1 },
          { q: "I have a baby ...", th: "ฉันมีน้อง...", choices: ["brother", "cat", "sister"], answer: 2 } ] },
      { d: 2, title: "At the Market", pic: "🥭",
        text: "Mai goes to the market with her mother. She buys three mangoes and one watermelon. The mangoes are yellow. Mai is happy.",
        th: "ใหม่ไปตลาดกับแม่ เธอซื้อมะม่วงสามลูกและแตงโมหนึ่งลูก มะม่วงสีเหลือง ใหม่มีความสุข",
        questions: [
          { q: "Who goes with Mai?", th: "ใครไปกับใหม่", choices: ["her father", "her mother", "her teacher"], answer: 1 },
          { q: "How many mangoes does she buy?", th: "เธอซื้อมะม่วงกี่ลูก", choices: ["one", "two", "three"], answer: 2 },
          { q: "What color are the mangoes?", th: "มะม่วงสีอะไร", choices: ["yellow", "green", "red"], answer: 0 } ] },
      { d: 2, title: "The Big Elephant", pic: "🐘",
        text: "Look at the elephant. It is big and gray. It has big ears and a long nose. It likes bananas and water.",
        th: "ดูช้างสิ มันตัวใหญ่และสีเทา มันมีหูใหญ่และจมูกยาว มันชอบกล้วยและน้ำ",
        questions: [
          { q: "What color is the elephant?", th: "ช้างสีอะไร", choices: ["pink", "gray", "brown"], answer: 1 },
          { q: "What does the elephant have?", th: "ช้างมีอะไร", choices: ["big ears", "small eyes", "a short nose"], answer: 0 },
          { q: "What does it like?", th: "มันชอบอะไร", choices: ["fish", "milk", "bananas"], answer: 2 } ] },
      { d: 2, title: "A Rainy Day", pic: "🌧️",
        text: "It is raining. Ben cannot play outside. He plays with his teddy bear at home. Then he drinks warm milk.",
        th: "ฝนกำลังตก เบนออกไปเล่นข้างนอกไม่ได้ เขาเล่นกับตุ๊กตาหมีที่บ้าน แล้วเขาก็ดื่มนมอุ่น ๆ",
        questions: [
          { q: "What is the weather?", th: "อากาศเป็นอย่างไร", choices: ["sunny", "rainy", "snowy"], answer: 1 },
          { q: "What does Ben play with?", th: "เบนเล่นกับอะไร", choices: ["a teddy bear", "a ball", "a kite"], answer: 0 },
          { q: "What does Ben drink?", th: "เบนดื่มอะไร", choices: ["juice", "water", "milk"], answer: 2 } ] },
      { d: 3, title: "Lin's Birthday", pic: "🎂",
        text: "Today is Lin's birthday. She is eight years old. Her mother makes a big chocolate cake. Her friends sing a song for her. Lin gets a pink doll and a kite.",
        th: "วันนี้เป็นวันเกิดของลิน เธออายุแปดขวบ แม่ทำเค้กช็อกโกแลตก้อนใหญ่ เพื่อน ๆ ร้องเพลงให้เธอ ลินได้ตุ๊กตาสีชมพูและว่าว",
        questions: [
          { q: "How old is Lin?", th: "ลินอายุเท่าไร", choices: ["seven", "eight", "nine"], answer: 1 },
          { q: "Who makes the cake?", th: "ใครทำเค้ก", choices: ["her mother", "her friends", "Lin"], answer: 0 },
          { q: "What do her friends do?", th: "เพื่อน ๆ ทำอะไร", choices: ["dance", "sing a song", "eat pizza"], answer: 1 },
          { q: "What color is the doll?", th: "ตุ๊กตาสีอะไร", choices: ["blue", "white", "pink"], answer: 2 } ] },
      { d: 3, title: "At the Zoo", pic: "🐒",
        text: "On Sunday, Pete goes to the zoo with his father. He sees a tiger, a bear and five monkeys. The monkeys eat bananas. Pete likes the monkeys best.",
        th: "วันอาทิตย์ พีทไปสวนสัตว์กับพ่อ เขาเห็นเสือ หมี และลิงห้าตัว ลิงกินกล้วย พีทชอบลิงที่สุด",
        questions: [
          { q: "When does Pete go to the zoo?", th: "พีทไปสวนสัตว์วันไหน", choices: ["on Sunday", "on Monday", "on Friday"], answer: 0 },
          { q: "Who goes with Pete?", th: "ใครไปกับพีท", choices: ["his mother", "his father", "his teacher"], answer: 1 },
          { q: "How many monkeys does he see?", th: "เขาเห็นลิงกี่ตัว", choices: ["three", "four", "five"], answer: 2 },
          { q: "Which animal does Pete like best?", th: "พีทชอบสัตว์อะไรที่สุด", choices: ["the tiger", "the monkeys", "the bear"], answer: 1 } ] }
    ]
  },

  p46: {
    name: "ป.4–6",
    topics: [
      { id: "jobs", name: "อาชีพ", icon: "🧑‍🏫", words: "teacher|ครู|🧑‍🏫; doctor|หมอ|🧑‍⚕️; nurse|พยาบาล|👩‍⚕️; farmer|ชาวนา/เกษตรกร|🧑‍🌾; cook|พ่อครัว/แม่ครัว|🧑‍🍳; police|ตำรวจ|👮; firefighter|นักดับเพลิง|🧑‍🚒; pilot|นักบิน|🧑‍✈️; singer|นักร้อง|🧑‍🎤; artist|ศิลปิน|🧑‍🎨; student|นักเรียน|🧑‍🎓; mechanic|ช่างซ่อมรถ|🧑‍🔧; scientist|นักวิทยาศาสตร์|🧑‍🔬" },
      { id: "places", name: "สถานที่", icon: "🏙️", words: "hospital|โรงพยาบาล|🏥; school|โรงเรียน|🏫; library|ห้องสมุด|📚; shop|ร้านค้า|🏪; bank|ธนาคาร|🏦; temple|วัด|🛕; park|สวนสาธารณะ|🏞️; post office|ที่ทำการไปรษณีย์|🏤; hotel|โรงแรม|🏨; restaurant|ร้านอาหาร|🍴; airport|สนามบิน|🛫; beach|ชายหาด|🏖️; museum|พิพิธภัณฑ์|🏛️" },
      { id: "weather", name: "สภาพอากาศ", icon: "🌦️", words: "rainy|ฝนตก|🌧️; sunny|แดดออก|🌞; windy|ลมแรง|🌬️; cloudy|มีเมฆมาก|☁️; hot|ร้อน|🥵; cold|หนาว|🥶; snowy|หิมะตก|🌨️; stormy|มีพายุ|⛈️; foggy|มีหมอก|🌫️; winter|ฤดูหนาว|⛄; rainbow|รุ้งกินน้ำ|🌈; lightning|ฟ้าแลบ|⚡" },
      { id: "food", name: "อาหาร", icon: "🍜", words: "noodles|ก๋วยเตี๋ยว|🍜; sandwich|แซนด์วิช|🥪; hamburger|แฮมเบอร์เกอร์|🍔; salad|สลัด|🥗; curry|แกง|🍛; hot dog|ฮอตด็อก|🌭; cheese|ชีส|🧀; chocolate|ช็อกโกแลต|🍫; tea|ชา|🍵; coffee|กาแฟ|☕; carrot|แครอท|🥕; corn|ข้าวโพด|🌽; potato|มันฝรั่ง|🥔; tomato|มะเขือเทศ|🍅; vegetable|ผัก|🥬" },
      { id: "transport", name: "การเดินทาง", icon: "🚆", words: "bicycle|จักรยาน|🚲; train|รถไฟ|🚆; airplane|เครื่องบิน|✈️; motorcycle|รถจักรยานยนต์|🏍️; taxi|แท็กซี่|🚕; truck|รถบรรทุก|🚚; ship|เรือใหญ่|🚢; helicopter|เฮลิคอปเตอร์|🚁; ambulance|รถพยาบาล|🚑; rocket|จรวด|🚀; bus stop|ป้ายรถเมล์|🚏" },
      { id: "things", name: "สิ่งของ", icon: "💻", words: "computer|คอมพิวเตอร์|💻; clock|นาฬิกาแขวน|⏰; phone|โทรศัพท์|📱; camera|กล้องถ่ายรูป|📷; television|โทรทัศน์|📺; umbrella|ร่ม|☂️; key|กุญแจ|🔑; glasses|แว่นตา|👓; watch|นาฬิกาข้อมือ|⌚; map|แผนที่|🗺️; calendar|ปฏิทิน|📅; mirror|กระจกเงา|🪞" },
      { id: "actions", name: "กริยา/การกระทำ", icon: "🏃", words: "swim|ว่ายน้ำ|🏊; sleep|นอนหลับ|😴; sing|ร้องเพลง|🎤; dance|เต้นรำ|💃; write|เขียน|✍️; run|วิ่ง|🏃; read|อ่าน|📖; walk|เดิน|🚶; climb|ปีน|🧗; paint|ระบายสี|🎨; ride|ขี่|🚴; drink|ดื่ม|🥤; eat|กิน|😋" },
      { id: "feelings", name: "ความรู้สึก", icon: "😀", words: "happy|มีความสุข|😀; sad|เศร้า|😢; angry|โกรธ|😠; tired|เหนื่อย|😫; scared|กลัว|😱; surprised|ประหลาดใจ|😮; sick|ป่วย|🤒; bored|เบื่อ|😑; excited|ตื่นเต้น|🤩; hungry|หิว|🤤" },
      { id: "sports", name: "กีฬาและงานอดิเรก", icon: "⚽", words: "football|ฟุตบอล|⚽; basketball|บาสเกตบอล|🏀; volleyball|วอลเลย์บอล|🏐; badminton|แบดมินตัน|🏸; tennis|เทนนิส|🎾; boxing|มวย|🥊; chess|หมากรุก|♟️; guitar|กีตาร์|🎸; piano|เปียโน|🎹; drum|กลอง|🥁; music|ดนตรี|🎵; game|เกม|🎮" },
      { id: "wild", name: "สัตว์โลกกว้าง", icon: "🦒", words: "giraffe|ยีราฟ|🦒; zebra|ม้าลาย|🦓; crocodile|จระเข้|🐊; dolphin|โลมา|🐬; whale|วาฬ|🐋; snake|งู|🐍; turtle|เต่า|🐢; penguin|เพนกวิน|🐧; butterfly|ผีเสื้อ|🦋; spider|แมงมุม|🕷️; kangaroo|จิงโจ้|🦘; owl|นกฮูก|🦉" }
    ],
    sentences: "I go to school by bus.|ฉันไปโรงเรียนด้วยรถบัส|🚌; She is a teacher.|เธอเป็นครู|🧑‍🏫; It is rainy today.|วันนี้ฝนตก|🌧️; What time is it?|ตอนนี้กี่โมงแล้ว|⏰; I get up at six o'clock.|ฉันตื่นนอนตอนหกโมง|🕕; My father is a farmer.|พ่อของฉันเป็นชาวนา|🧑‍🌾; There are three books on the table.|มีหนังสือสามเล่มอยู่บนโต๊ะ|📚; Can you swim?|คุณว่ายน้ำเป็นไหม|🏊; I eat rice for breakfast.|ฉันกินข้าวเป็นอาหารเช้า|🍚; We play football after school.|เราเล่นฟุตบอลหลังเลิกเรียน|⚽; Where is the library?|ห้องสมุดอยู่ที่ไหน|📚; He is taller than his brother.|เขาสูงกว่าพี่ชายของเขา|📏; Happy birthday to you.|สุขสันต์วันเกิด|🎂; I am tired and hungry.|ฉันเหนื่อยและหิว|😫; My favorite food is pizza.|อาหารที่ฉันชอบที่สุดคือพิซซ่า|🍕; She wants to be a doctor.|เธออยากเป็นหมอ|👩‍⚕️; How much is this shirt?|เสื้อตัวนี้ราคาเท่าไร|👕; It is fifty baht.|ราคาห้าสิบบาท|💵; Turn left at the bank.|เลี้ยวซ้ายที่ธนาคาร|🏦; The post office is next to the park.|ไปรษณีย์อยู่ติดกับสวนสาธารณะ|🏤; I went to the beach last weekend.|สุดสัปดาห์ที่แล้วฉันไปทะเล|🏖️; We visited the museum yesterday.|เมื่อวานเราไปพิพิธภัณฑ์|🏛️; What do you do on Sundays?|วันอาทิตย์คุณทำอะไร|📅; I help my parents at home.|ฉันช่วยพ่อแม่ทำงานบ้าน|🏠; Don't run in the classroom.|อย่าวิ่งในห้องเรียน|🚫; Please be quiet in the library.|กรุณาเงียบในห้องสมุด|🤫; It is cold in winter.|ฤดูหนาวอากาศหนาว|⛄; Bring an umbrella, it might rain.|เอาร่มไปด้วย ฝนอาจจะตก|☂️; I feel sick today.|วันนี้ฉันรู้สึกไม่สบาย|🤒; You should see a doctor.|คุณควรไปหาหมอ|🧑‍⚕️; My brother can play the guitar.|พี่ชายของฉันเล่นกีตาร์เป็น|🎸; Elephants are bigger than tigers.|ช้างตัวใหญ่กว่าเสือ|🐘; The giraffe has a long neck.|ยีราฟมีคอยาว|🦒; I brush my teeth twice a day.|ฉันแปรงฟันวันละสองครั้ง|🪥; What is your favorite sport?|กีฬาที่คุณชอบที่สุดคืออะไร|🏀; I am going to visit my grandmother.|ฉันจะไปเยี่ยมคุณยาย|👵; Can I borrow your pencil?|ขอยืมดินสอหน่อยได้ไหม|✏️; Sure, here you are.|ได้เลย นี่จ้ะ|🤝; Excuse me, where is the toilet?|ขอโทษ ห้องน้ำอยู่ที่ไหน|🚻; The train leaves at nine o'clock.|รถไฟออกตอนเก้าโมง|🚆",
    passages: [
      { d: 1, title: "My Pen Pal", pic: "✉️",
        text: "Hello! My name is Anna. I am from England. I am twelve years old. I like reading and swimming. I want to visit Thailand.",
        th: "สวัสดี ฉันชื่อแอนนา ฉันมาจากประเทศอังกฤษ ฉันอายุสิบสองปี ฉันชอบอ่านหนังสือและว่ายน้ำ ฉันอยากไปเที่ยวประเทศไทย",
        questions: [
          { q: "Where is Anna from?", th: "แอนนามาจากที่ไหน", choices: ["Thailand", "England", "Japan"], answer: 1 },
          { q: "How old is Anna?", th: "แอนนาอายุเท่าไร", choices: ["twelve", "ten", "eleven"], answer: 0 },
          { q: "What does Anna like?", th: "แอนนาชอบอะไร", choices: ["singing and dancing", "cooking", "reading and swimming"], answer: 2 } ] },
      { d: 1, title: "The Fire Station", pic: "🧑‍🚒",
        text: "Firefighters work at the fire station. They wear red hats. They drive a big red truck. They help people every day.",
        th: "นักดับเพลิงทำงานที่สถานีดับเพลิง พวกเขาสวมหมวกสีแดง ขับรถบรรทุกคันใหญ่สีแดง และช่วยเหลือผู้คนทุกวัน",
        questions: [
          { q: "Where do firefighters work?", th: "นักดับเพลิงทำงานที่ไหน", choices: ["at the hospital", "at the fire station", "at the bank"], answer: 1 },
          { q: "What color are their hats?", th: "หมวกของพวกเขาสีอะไร", choices: ["red", "blue", "black"], answer: 0 },
          { q: "What do they drive?", th: "พวกเขาขับอะไร", choices: ["a taxi", "a small car", "a big red truck"], answer: 2 } ] },
      { d: 2, title: "Nok's Day", pic: "🚲",
        text: "Nok is eleven years old. She gets up at six o'clock every morning. She eats rice and eggs for breakfast. Then she goes to school by bicycle. Her favorite subject is English. After school, she helps her mother in the kitchen.",
        th: "นกอายุสิบเอ็ดปี เธอตื่นนอนตอนหกโมงทุกเช้า เธอกินข้าวกับไข่เป็นอาหารเช้า แล้วไปโรงเรียนด้วยจักรยาน วิชาที่เธอชอบที่สุดคือภาษาอังกฤษ หลังเลิกเรียนเธอช่วยแม่ทำงานในครัว",
        questions: [
          { q: "How old is Nok?", th: "นกอายุเท่าไร", choices: ["ten", "eleven", "twelve"], answer: 1 },
          { q: "How does Nok go to school?", th: "นกไปโรงเรียนอย่างไร", choices: ["by bus", "on foot", "by bicycle"], answer: 2 },
          { q: "What is her favorite subject?", th: "วิชาที่เธอชอบที่สุดคืออะไร", choices: ["English", "Math", "Art"], answer: 0 },
          { q: "What does she do after school?", th: "หลังเลิกเรียนเธอทำอะไร", choices: ["plays football", "helps her mother", "goes to the market"], answer: 1 } ] },
      { d: 2, title: "The Rainy Day", pic: "🌈",
        text: "Today it is rainy. Tom wants to play football, but he cannot go outside. He stays at home and reads a book about animals. In the evening, the rain stops and Tom sees a rainbow in the sky.",
        th: "วันนี้ฝนตก ทอมอยากเล่นฟุตบอลแต่ออกไปข้างนอกไม่ได้ เขาอยู่บ้านและอ่านหนังสือเกี่ยวกับสัตว์ ตอนเย็นฝนหยุดและทอมเห็นรุ้งกินน้ำบนท้องฟ้า",
        questions: [
          { q: "What is the weather today?", th: "วันนี้อากาศเป็นอย่างไร", choices: ["sunny", "rainy", "windy"], answer: 1 },
          { q: "What does Tom want to do?", th: "ทอมอยากทำอะไร", choices: ["play football", "swim", "sleep"], answer: 0 },
          { q: "What is his book about?", th: "หนังสือของเขาเกี่ยวกับอะไร", choices: ["cars", "food", "animals"], answer: 2 },
          { q: "What does Tom see in the evening?", th: "ตอนเย็นทอมเห็นอะไร", choices: ["a rainbow", "the moon", "a bird"], answer: 0 } ] },
      { d: 2, title: "A Trip to Chiang Mai", pic: "🚆",
        text: "Last month, my family went to Chiang Mai by train. The trip took ten hours. It was cold there. We visited a temple on a mountain and bought souvenirs at the night market.",
        th: "เดือนที่แล้วครอบครัวของฉันไปเชียงใหม่ด้วยรถไฟ ใช้เวลาเดินทางสิบชั่วโมง ที่นั่นอากาศหนาว เราไปเที่ยววัดบนภูเขาและซื้อของที่ระลึกที่ตลาดกลางคืน",
        questions: [
          { q: "How did the family go to Chiang Mai?", th: "ครอบครัวไปเชียงใหม่อย่างไร", choices: ["by plane", "by train", "by car"], answer: 1 },
          { q: "How long was the trip?", th: "การเดินทางใช้เวลานานเท่าไร", choices: ["ten hours", "two hours", "one day"], answer: 0 },
          { q: "What was the weather like?", th: "อากาศเป็นอย่างไร", choices: ["hot", "rainy", "cold"], answer: 2 },
          { q: "Where did they buy souvenirs?", th: "พวกเขาซื้อของที่ระลึกที่ไหน", choices: ["at the temple", "at the night market", "at the airport"], answer: 1 } ] },
      { d: 3, title: "Our School Garden", pic: "🥬",
        text: "Our school has a small garden. Students grow vegetables like morning glory and cabbage. Every Friday, we water the plants and pull the weeds. The vegetables go to the school kitchen for lunch.",
        th: "โรงเรียนของเรามีสวนเล็ก ๆ นักเรียนปลูกผัก เช่น ผักบุ้งและกะหล่ำปลี ทุกวันศุกร์เรารดน้ำต้นไม้และถอนวัชพืช ผักจะถูกส่งไปที่โรงครัวของโรงเรียนเพื่อทำอาหารกลางวัน",
        questions: [
          { q: "What do students grow?", th: "นักเรียนปลูกอะไร", choices: ["flowers", "vegetables", "fruit trees"], answer: 1 },
          { q: "When do they water the plants?", th: "พวกเขารดน้ำต้นไม้วันไหน", choices: ["every Monday", "every day", "every Friday"], answer: 2 },
          { q: "Where do the vegetables go?", th: "ผักถูกส่งไปที่ไหน", choices: ["the school kitchen", "the market", "the hospital"], answer: 0 } ] },
      { d: 3, title: "Sports Day", pic: "🏃",
        text: "Our school had a sports day last Friday. Students were in four teams: red, blue, green and yellow. I ran in the relay race and my team won second place. After that, we ate ice cream together. It was the best day of the year.",
        th: "โรงเรียนของเราจัดงานกีฬาสีเมื่อวันศุกร์ที่แล้ว นักเรียนแบ่งเป็นสี่ทีม คือ แดง น้ำเงิน เขียว และเหลือง ฉันวิ่งผลัดและทีมของฉันได้ที่สอง หลังจากนั้นเรากินไอศกรีมด้วยกัน เป็นวันที่ดีที่สุดของปี",
        questions: [
          { q: "When was sports day?", th: "งานกีฬาสีจัดเมื่อไร", choices: ["last Friday", "last Monday", "yesterday"], answer: 0 },
          { q: "How many teams were there?", th: "มีกี่ทีม", choices: ["three", "four", "five"], answer: 1 },
          { q: "Which race did the writer run?", th: "ผู้เขียนวิ่งแข่งประเภทไหน", choices: ["the long race", "the swimming race", "the relay race"], answer: 2 },
          { q: "Which place did the team win?", th: "ทีมได้ที่เท่าไร", choices: ["first", "second", "third"], answer: 1 } ] },
      { d: 3, title: "Saving Water", pic: "💧",
        text: "Water is very important for all living things. We should save water every day. Turn off the tap when you brush your teeth. Take a short shower instead of a bath. Use the water from washing vegetables to water plants.",
        th: "น้ำสำคัญมากสำหรับสิ่งมีชีวิตทุกชนิด เราควรประหยัดน้ำทุกวัน ปิดก๊อกน้ำขณะแปรงฟัน อาบน้ำฝักบัวแต่น้อยแทนการแช่อ่าง และนำน้ำที่ล้างผักไปรดต้นไม้",
        questions: [
          { q: "Why is water important?", th: "ทำไมน้ำจึงสำคัญ", choices: ["for all living things", "for playing games", "for cars"], answer: 0 },
          { q: "What should you do when you brush your teeth?", th: "ขณะแปรงฟันควรทำอย่างไร", choices: ["sing a song", "turn off the tap", "take a bath"], answer: 1 },
          { q: "What water can you use for plants?", th: "น้ำอะไรนำไปรดต้นไม้ได้", choices: ["sea water", "hot water", "water from washing vegetables"], answer: 2 } ] }
    ]
  }
};
