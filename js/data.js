// คลังเนื้อหา: แก้ไข/เพิ่มได้ที่ไฟล์นี้ไฟล์เดียว
// level: "p13" = ป.1–3, "p46" = ป.4–6
window.CONTENT = {
  p13: {
    name: "ป.1–3",
    words: [
      { en: "cat", th: "แมว", pic: "🐱" },
      { en: "dog", th: "สุนัข", pic: "🐶" },
      { en: "bird", th: "นก", pic: "🐦" },
      { en: "fish", th: "ปลา", pic: "🐟" },
      { en: "cow", th: "วัว", pic: "🐮" },
      { en: "pig", th: "หมู", pic: "🐷" },
      { en: "duck", th: "เป็ด", pic: "🦆" },
      { en: "rabbit", th: "กระต่าย", pic: "🐰" },
      { en: "elephant", th: "ช้าง", pic: "🐘" },
      { en: "monkey", th: "ลิง", pic: "🐒" },
      { en: "apple", th: "แอปเปิล", pic: "🍎" },
      { en: "banana", th: "กล้วย", pic: "🍌" },
      { en: "orange", th: "ส้ม", pic: "🍊" },
      { en: "mango", th: "มะม่วง", pic: "🥭" },
      { en: "grapes", th: "องุ่น", pic: "🍇" },
      { en: "watermelon", th: "แตงโม", pic: "🍉" },
      { en: "red", th: "สีแดง", pic: "🟥" },
      { en: "blue", th: "สีน้ำเงิน", pic: "🟦" },
      { en: "green", th: "สีเขียว", pic: "🟩" },
      { en: "yellow", th: "สีเหลือง", pic: "🟨" },
      { en: "one", th: "หนึ่ง", pic: "1️⃣" },
      { en: "two", th: "สอง", pic: "2️⃣" },
      { en: "three", th: "สาม", pic: "3️⃣" },
      { en: "four", th: "สี่", pic: "4️⃣" },
      { en: "five", th: "ห้า", pic: "5️⃣" },
      { en: "eye", th: "ตา", pic: "👁️" },
      { en: "ear", th: "หู", pic: "👂" },
      { en: "nose", th: "จมูก", pic: "👃" },
      { en: "mouth", th: "ปาก", pic: "👄" },
      { en: "hand", th: "มือ", pic: "✋" },
      { en: "foot", th: "เท้า", pic: "🦶" },
      { en: "book", th: "หนังสือ", pic: "📕" },
      { en: "pencil", th: "ดินสอ", pic: "✏️" },
      { en: "bag", th: "กระเป๋า", pic: "🎒" },
      { en: "mother", th: "แม่", pic: "👩" },
      { en: "father", th: "พ่อ", pic: "👨" },
      { en: "baby", th: "เด็กทารก", pic: "👶" },
      { en: "sun", th: "ดวงอาทิตย์", pic: "☀️" },
      { en: "moon", th: "ดวงจันทร์", pic: "🌙" },
      { en: "star", th: "ดาว", pic: "⭐" },
      { en: "tree", th: "ต้นไม้", pic: "🌳" },
      { en: "car", th: "รถยนต์", pic: "🚗" },
      { en: "bus", th: "รถบัส", pic: "🚌" },
      { en: "ball", th: "ลูกบอล", pic: "⚽" },
      { en: "house", th: "บ้าน", pic: "🏠" }
    ],
    sentences: [
      { en: "This is a cat.", th: "นี่คือแมว", pic: "🐱" },
      { en: "I like apples.", th: "ฉันชอบแอปเปิล", pic: "🍎" },
      { en: "It is red.", th: "มันเป็นสีแดง", pic: "🟥" },
      { en: "I have two eyes.", th: "ฉันมีตาสองข้าง", pic: "👀" },
      { en: "The sun is hot.", th: "ดวงอาทิตย์ร้อน", pic: "☀️" },
      { en: "I can run.", th: "ฉันวิ่งได้", pic: "🏃" },
      { en: "Good morning.", th: "สวัสดีตอนเช้า", pic: "🌅" },
      { en: "Thank you.", th: "ขอบคุณ", pic: "🙏" },
      { en: "How are you?", th: "คุณสบายดีไหม", pic: "🙂" },
      { en: "I am fine.", th: "ฉันสบายดี", pic: "😊" },
      { en: "This is my mother.", th: "นี่คือแม่ของฉัน", pic: "👩" },
      { en: "I see a bird.", th: "ฉันเห็นนก", pic: "🐦" }
    ],
    passages: [
      {
        title: "My Cat",
        pic: "🐱",
        text: "I have a cat. Its name is Momo. Momo is white. It likes fish. It sleeps on my bed.",
        th: "ฉันมีแมวหนึ่งตัว มันชื่อโมโม่ โมโม่สีขาว มันชอบปลา มันนอนบนเตียงของฉัน",
        questions: [
          { q: "What color is Momo?", th: "โมโม่สีอะไร", choices: ["white", "black", "red"], answer: 0 },
          { q: "What does Momo like?", th: "โมโม่ชอบอะไร", choices: ["rice", "fish", "apples"], answer: 1 },
          { q: "Where does Momo sleep?", th: "โมโม่นอนที่ไหน", choices: ["in the tree", "in the bag", "on my bed"], answer: 2 }
        ]
      },
      {
        title: "My Family",
        pic: "👨‍👩‍👧",
        text: "This is my family. My father is tall. My mother is kind. I have a baby sister. We love each other.",
        th: "นี่คือครอบครัวของฉัน พ่อของฉันตัวสูง แม่ของฉันใจดี ฉันมีน้องสาวตัวเล็ก เรารักกัน",
        questions: [
          { q: "Who is tall?", th: "ใครตัวสูง", choices: ["father", "mother", "baby sister"], answer: 0 },
          { q: "Who is kind?", th: "ใครใจดี", choices: ["father", "mother", "baby sister"], answer: 1 },
          { q: "I have a baby ...", th: "ฉันมีน้อง...", choices: ["brother", "cat", "sister"], answer: 2 }
        ]
      },
      {
        title: "At the Market",
        pic: "🥭",
        text: "Mai goes to the market with her mother. She buys three mangoes and one watermelon. The mangoes are yellow. Mai is happy.",
        th: "ใหม่ไปตลาดกับแม่ เธอซื้อมะม่วงสามลูกและแตงโมหนึ่งลูก มะม่วงสีเหลือง ใหม่มีความสุข",
        questions: [
          { q: "Who goes with Mai?", th: "ใครไปกับใหม่", choices: ["her father", "her mother", "her teacher"], answer: 1 },
          { q: "How many mangoes does she buy?", th: "เธอซื้อมะม่วงกี่ลูก", choices: ["one", "two", "three"], answer: 2 },
          { q: "What color are the mangoes?", th: "มะม่วงสีอะไร", choices: ["yellow", "green", "red"], answer: 0 }
        ]
      }
    ]
  },

  p46: {
    name: "ป.4–6",
    words: [
      { en: "teacher", th: "ครู", pic: "🧑‍🏫" },
      { en: "doctor", th: "หมอ", pic: "🧑‍⚕️" },
      { en: "farmer", th: "ชาวนา", pic: "🧑‍🌾" },
      { en: "cook", th: "พ่อครัว/แม่ครัว", pic: "🧑‍🍳" },
      { en: "police", th: "ตำรวจ", pic: "👮" },
      { en: "hospital", th: "โรงพยาบาล", pic: "🏥" },
      { en: "school", th: "โรงเรียน", pic: "🏫" },
      { en: "library", th: "ห้องสมุด", pic: "📚" },
      { en: "rainy", th: "ฝนตก", pic: "🌧️" },
      { en: "sunny", th: "แดดออก", pic: "🌞" },
      { en: "windy", th: "ลมแรง", pic: "🌬️" },
      { en: "cloudy", th: "มีเมฆมาก", pic: "☁️" },
      { en: "rice", th: "ข้าว", pic: "🍚" },
      { en: "noodles", th: "ก๋วยเตี๋ยว", pic: "🍜" },
      { en: "chicken", th: "ไก่", pic: "🍗" },
      { en: "egg", th: "ไข่", pic: "🥚" },
      { en: "milk", th: "นม", pic: "🥛" },
      { en: "bicycle", th: "จักรยาน", pic: "🚲" },
      { en: "train", th: "รถไฟ", pic: "🚆" },
      { en: "airplane", th: "เครื่องบิน", pic: "✈️" },
      { en: "umbrella", th: "ร่ม", pic: "☂️" },
      { en: "computer", th: "คอมพิวเตอร์", pic: "💻" },
      { en: "clock", th: "นาฬิกา", pic: "⏰" },
      { en: "chair", th: "เก้าอี้", pic: "🪑" },
      { en: "swim", th: "ว่ายน้ำ", pic: "🏊" },
      { en: "sleep", th: "นอนหลับ", pic: "😴" },
      { en: "sing", th: "ร้องเพลง", pic: "🎤" },
      { en: "dance", th: "เต้นรำ", pic: "💃" },
      { en: "write", th: "เขียน", pic: "✍️" },
      { en: "happy", th: "มีความสุข", pic: "😀" },
      { en: "sad", th: "เศร้า", pic: "😢" },
      { en: "angry", th: "โกรธ", pic: "😠" },
      { en: "tired", th: "เหนื่อย", pic: "😫" },
      { en: "rainbow", th: "รุ้งกินน้ำ", pic: "🌈" },
      { en: "vegetable", th: "ผัก", pic: "🥬" },
      { en: "birthday", th: "วันเกิด", pic: "🎂" }
    ],
    sentences: [
      { en: "I go to school by bus.", th: "ฉันไปโรงเรียนด้วยรถบัส", pic: "🚌" },
      { en: "She is a teacher.", th: "เธอเป็นครู", pic: "🧑‍🏫" },
      { en: "It is rainy today.", th: "วันนี้ฝนตก", pic: "🌧️" },
      { en: "What time is it?", th: "ตอนนี้กี่โมงแล้ว", pic: "⏰" },
      { en: "I get up at six o'clock.", th: "ฉันตื่นนอนตอนหกโมง", pic: "🕕" },
      { en: "My father is a farmer.", th: "พ่อของฉันเป็นชาวนา", pic: "🧑‍🌾" },
      { en: "There are three books on the table.", th: "มีหนังสือสามเล่มอยู่บนโต๊ะ", pic: "📚" },
      { en: "Can you swim?", th: "คุณว่ายน้ำเป็นไหม", pic: "🏊" },
      { en: "I eat rice for breakfast.", th: "ฉันกินข้าวเป็นอาหารเช้า", pic: "🍚" },
      { en: "We play football after school.", th: "เราเล่นฟุตบอลหลังเลิกเรียน", pic: "⚽" },
      { en: "Where is the library?", th: "ห้องสมุดอยู่ที่ไหน", pic: "📚" },
      { en: "He is taller than his brother.", th: "เขาสูงกว่าพี่ชายของเขา", pic: "📏" },
      { en: "Happy birthday to you.", th: "สุขสันต์วันเกิด", pic: "🎂" },
      { en: "I am tired and hungry.", th: "ฉันเหนื่อยและหิว", pic: "😫" }
    ],
    passages: [
      {
        title: "Nok's Day",
        pic: "🚲",
        text: "Nok is eleven years old. She gets up at six o'clock every morning. She eats rice and eggs for breakfast. Then she goes to school by bicycle. Her favorite subject is English. After school, she helps her mother in the kitchen.",
        th: "นกอายุสิบเอ็ดปี เธอตื่นนอนตอนหกโมงทุกเช้า เธอกินข้าวกับไข่เป็นอาหารเช้า แล้วไปโรงเรียนด้วยจักรยาน วิชาที่เธอชอบที่สุดคือภาษาอังกฤษ หลังเลิกเรียนเธอช่วยแม่ทำงานในครัว",
        questions: [
          { q: "How old is Nok?", th: "นกอายุเท่าไร", choices: ["ten", "eleven", "twelve"], answer: 1 },
          { q: "How does Nok go to school?", th: "นกไปโรงเรียนอย่างไร", choices: ["by bus", "on foot", "by bicycle"], answer: 2 },
          { q: "What is her favorite subject?", th: "วิชาที่เธอชอบที่สุดคืออะไร", choices: ["English", "Math", "Art"], answer: 0 },
          { q: "What does she do after school?", th: "หลังเลิกเรียนเธอทำอะไร", choices: ["plays football", "helps her mother", "goes to the market"], answer: 1 }
        ]
      },
      {
        title: "The Rainy Day",
        pic: "🌈",
        text: "Today it is rainy. Tom wants to play football, but he cannot go outside. He stays at home and reads a book about animals. In the evening, the rain stops and Tom sees a rainbow in the sky.",
        th: "วันนี้ฝนตก ทอมอยากเล่นฟุตบอลแต่ออกไปข้างนอกไม่ได้ เขาอยู่บ้านและอ่านหนังสือเกี่ยวกับสัตว์ ตอนเย็นฝนหยุดและทอมเห็นรุ้งกินน้ำบนท้องฟ้า",
        questions: [
          { q: "What is the weather today?", th: "วันนี้อากาศเป็นอย่างไร", choices: ["sunny", "rainy", "windy"], answer: 1 },
          { q: "What does Tom want to do?", th: "ทอมอยากทำอะไร", choices: ["play football", "swim", "sleep"], answer: 0 },
          { q: "What is his book about?", th: "หนังสือของเขาเกี่ยวกับอะไร", choices: ["cars", "food", "animals"], answer: 2 },
          { q: "What does Tom see in the evening?", th: "ตอนเย็นทอมเห็นอะไร", choices: ["a rainbow", "the moon", "a bird"], answer: 0 }
        ]
      },
      {
        title: "Our School Garden",
        pic: "🥬",
        text: "Our school has a small garden. Students grow vegetables like morning glory and cabbage. Every Friday, we water the plants and pull the weeds. The vegetables go to the school kitchen for lunch.",
        th: "โรงเรียนของเรามีสวนเล็ก ๆ นักเรียนปลูกผัก เช่น ผักบุ้งและกะหล่ำปลี ทุกวันศุกร์เรารดน้ำต้นไม้และถอนวัชพืช ผักจะถูกส่งไปที่โรงครัวของโรงเรียนเพื่อทำอาหารกลางวัน",
        questions: [
          { q: "What do students grow?", th: "นักเรียนปลูกอะไร", choices: ["flowers", "vegetables", "fruit trees"], answer: 1 },
          { q: "When do they water the plants?", th: "พวกเขารดน้ำต้นไม้วันไหน", choices: ["every Monday", "every day", "every Friday"], answer: 2 },
          { q: "Where do the vegetables go?", th: "ผักถูกส่งไปที่ไหน", choices: ["the school kitchen", "the market", "the hospital"], answer: 0 }
        ]
      }
    ]
  }
};
