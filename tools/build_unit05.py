"""Builds content/unit05.json for Unit 5: Meaning in Pictures.

Book: Think Big Visual Arts Grade 6 (IAD), printed pages 81 to 102.
Every text is a pair: ["English", "Thai"]. English is very short and simple.
Pictures: our own drawings (SVG) in img/unit5/, made by tools/make_pictures_unit05_06.py. No book pictures.
Run:  python3 tools/build_unit05.py      (then python3 tools/check_unit.py 05)
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from sitecfg import SITE_BUILD  # noqa: E402

ROOT = os.path.join(os.path.dirname(__file__), "..")


def P(en, th):
    return [en, th]


def pic(img, cap=None):
    d = {"img": "img/unit5/" + img}
    assert os.path.exists(os.path.join(ROOT, d["img"])), img
    if cap:
        d["cap"] = cap
    return d


ROUTINES = {
    "start": P("UNIT 5", "หน่วยที่ 5"),
    "look": P("LOOK AND LEARN", "ดูและเรียนรู้"),
    "point": P("POINT AND NAME", "ชี้และบอกชื่อ"),
    "vote": P("FINGER VOTE", "ชูนิ้วเลือกคำตอบ"),
    "think": P("THINK", "คิด"),
    "review": P("UNIT REVIEW", "ทบทวนบทเรียน"),
    "draw": P("DRAW ALONG", "วาดตาม"),
}
AB = P("A = 1 finger · B = 2 fingers", "A = ชู 1 นิ้ว · B = ชู 2 นิ้ว")

# ---------------------------------------------------------------- WHAT YOU NEED
MATERIALS = {
    "intro": P("Get these things ready before the lesson.", "เตรียมของเหล่านี้ก่อนเริ่มเรียน"),
    "must": [
        {"fig": "matBook", "name": P("Arts book", "หนังสือศิลปะ"), "note": P("We draw in the book on p.94 to 97.", "เราจะวาดในหนังสือหน้า 94 ถึง 97")},
        {"fig": "matPencil", "name": P("Pencil", "ดินสอ"), "note": P("Draw light lines first.", "วาดเส้นเบา ๆ ก่อน")},
        {"fig": "matEraser", "name": P("Eraser", "ยางลบ"), "note": P("Rub out lines you do not need.", "ลบเส้นที่ไม่ต้องการ")},
        {"fig": "matSharpener", "name": P("Sharpener", "กบเหลาดินสอ"), "note": P("A sharp pencil makes neat labels.", "ดินสอแหลมช่วยให้เขียนป้ายชื่อได้เรียบร้อย")},
    ],
    "recTitle": P("🎨 Colours: we use", "สีที่เราใช้"),
    "recommend": {"fig": "matColourPencils", "name": P("Colour pencils", "สีไม้"),
                  "why": [P("The book says: simple lines, then colour pencil or watercolour.", "หนังสือบอกว่า: วาดเส้นง่าย ๆ แล้วลงสีไม้หรือสีน้ำ"),
                          P("Colour pencils are easy and quick in class.", "สีไม้ใช้ง่ายและเร็วในห้องเรียน"),
                          P("Bright colours make a diagram easy to read.", "สีสดใสทำให้แผนผังอ่านง่าย")],
                  "example": pic("house-4.svg", P("A diagram with bright colours", "แผนผังที่ลงสีสดใส"))},
}

# ---------------------------------------------------------------- WORDS (book p.81; Thai meanings from the book)
VOCAB = [
    ["Diagram", "(n.)", "แผนภาพ แผนผัง", P("Draw a diagram of your classroom.", "วาดแผนผังห้องเรียนของเรา"), "🗺️"],
    ["Illustration", "(n.)", "ภาพประกอบ การแสดงตัวอย่าง", P("The story has lovely illustrations.", "นิทานเรื่องนี้มีภาพประกอบที่น่ารัก"), "📖"],
    ["Layout", "(n.)", "โครงงาน แผนงาน การวางผัง", P("The map shows the layout of the park.", "แผนที่แสดงการวางผังของสวน"), "📐"],
    ["Simplify", "(v.)", "ทำให้ง่ายขึ้น เข้าใจง่าย ทำให้กระจ่าง", P("Simplify the house: use squares.", "ทำบ้านให้ง่ายขึ้น: ใช้สี่เหลี่ยม"), "🔹"],
    ["Complicated", "(adj.)", "ยากที่จะเข้าใจ ซับซ้อน", P("Too many lines look complicated.", "เส้นเยอะเกินไปดูซับซ้อน"), "🧶"],
    ["Display", "(n.), (v.)", "การแสดง นำเสนอ สาธิต", P("The picture displays the cake ingredients.", "ภาพแสดงส่วนผสมของเค้ก"), "🖼️"],
    ["Pantry", "(n.)", "ห้องหรือตู้สำหรับเก็บอาหารหรือเครื่องครัว", P("The rabbit keeps carrots in the pantry.", "กระต่ายเก็บแครอทไว้ในห้องเก็บอาหาร"), "🥫"],
    ["Shelter", "(n.), (v.)", "ที่กำบัง ที่พักอาศัย ให้ที่กำบัง ปกป้อง", P("We rest in the shelter.", "เราพักในที่พัก"), "🛖"],
    ["Fertiliser", "(n.)", "ปุ๋ย", P("Give the tree some fertiliser.", "ใส่ปุ๋ยให้ต้นไม้"), "🌱"],
    ["Breezy", "(adj.)", "มีลมอ่อน ๆ ที่พัดอย่างเบา ๆ", P("It is breezy at the beach.", "ที่ชายหาดมีลมพัดเบา ๆ"), "🍃"],
]

# ---------------------------------------------------------------- LESSON SLIDES (book p.82 to 93)
SLIDES = []


def slide(page, routine, title, lines, pics=(), vote=None, tip=None, lesson=None, guide=None):
    s = {"page": page, "routine": ROUTINES[routine], "title": title, "lines": list(lines), "pics": list(pics)}
    for k, v in (("lesson", lesson), ("guide", guide), ("vote", vote), ("tip", tip)):
        if v:
            s[k] = v
    SLIDES.append(s)


# Lesson 1: practise drawing, bird's eye view (p.82 to 85)
slide(82, "start", P("Meaning in pictures", "ความหมายในภาพ"),
      [P("Pictures can tell stories and share ideas.", "ภาพเล่าเรื่องและสื่อความคิดได้"),
       P("Picture diagrams · Diagrams · Illustrations", "ภาพแผนภาพ · แผนผัง · ภาพประกอบ")],
      [pic("p82-content-map-verified.svg", P("Practice drawing things · Picture diagram · Diagram · Illustration", "ฝึกวาดสิ่งต่าง ๆ · ภาพแผนภาพ · แผนผัง · ภาพประกอบ"))], lesson=P("Lesson 1: Draw simply", "บทที่ 1: วาดง่าย ๆ"))
slide(82, "think", P("Which do you like best?", "ชอบอะไรมากที่สุด"),
      [P("Picture diagrams, diagrams or illustrations?", "ภาพแผนภาพ แผนผัง หรือภาพประกอบ"), P("Tell a friend why.", "บอกเพื่อนว่าเพราะอะไร")])
slide(83, "look", P("Keep it simple", "วาดให้ง่าย"),
      [P("Practise drawing things.", "ฝึกวาดสิ่งต่าง ๆ"), P("Not many details. Simple lines.", "รายละเอียดไม่ต้องเยอะ ใช้เส้นง่าย ๆ"),
       P("Then colour pencil or watercolour.", "แล้วลงสีไม้หรือสีน้ำ")])
slide(84, "look", P("The bird's eye view", "มุมมองแบบตานก"),
      [P("A map looks DOWN from high up.", "แผนที่มองลงมาจากที่สูง"), P("Like a bird flying over!", "เหมือนนกบินอยู่ข้างบน")],
      [pic("birds-eye.svg")])
slide(84, "vote", P("Looking down from above. What is it called?", "มองลงมาจากด้านบน เรียกว่าอะไร"), [AB], [pic("birds-eye.svg")],
      vote={"options": [P("A. Bird's eye view", "A. มุมมองแบบตานก"), P("B. Side view", "B. มุมด้านข้าง")], "answer": 0,
            "why": P("A top view is a bird's eye view.", "มุมมองจากด้านบนคือมุมมองแบบตานก")})
slide(85, "look", P("Draw with confidence", "วาดอย่างมั่นใจ"),
      [P("Practise people from different angles.", "ฝึกวาดคนจากหลายมุม"), P("Practise animals too.", "ฝึกวาดสัตว์ด้วย"),
       P("Be brave. Keep it simple.", "กล้าวาด วาดให้ง่าย")])

# Lesson 2: picture diagrams and diagrams (p.86 to 90)
slide(86, "look", P("Picture diagram", "ภาพแผนภาพ"),
      [P("A picture that tells a story or shows information.", "ภาพที่เล่าเรื่องหรือแสดงข้อมูล"),
       P("Clear pictures need no words!", "ถ้าภาพชัดเจน ไม่ต้องใช้คำเลย")],
      [pic("tortoise-hare-p86-verified.webp")], lesson=P("Lesson 2: Picture diagrams and diagrams", "บทที่ 2: ภาพแผนภาพและแผนผัง"))
slide(87, "point", P("The rabbit's happy house", "บ้านแสนสุขของกระต่าย"),
      [P("Bedroom · Pantry · Dining room · Living room · Toilet", "ห้องนอน · ห้องเก็บอาหาร · ห้องรับประทานอาหาร · ห้องนั่งเล่น · ห้องน้ำ"),
       P("A key (a list of names) makes it less complicated.", "คำอธิบายสัญลักษณ์ (รายชื่อ) ช่วยให้ดูไม่ซับซ้อน")],
      tip=P("Look at the rabbit's house in your book on p.87.", "ดูบ้านกระต่ายในหนังสือหน้า 87"))
slide(88, "look", P("Show the parts", "แสดงส่วนประกอบ"),
      [P("This picture diagram shows what we need for a cake.", "ภาพแผนภาพนี้แสดงสิ่งที่ต้องใช้ทำเค้ก"),
       P("Easy to understand!", "เข้าใจง่าย")],
      [pic("cake-p88-verified.webp")])
slide(88, "vote", P("Show each part of a food. Which one?", "แสดงแต่ละส่วนของอาหาร ใช้อะไร"), [AB], [pic("cake-p88-verified.webp")],
      vote={"options": [P("A. A map", "A. แผนที่"), P("B. A picture diagram", "B. ภาพแผนภาพ")], "answer": 1,
            "why": P("A picture diagram shows each part clearly.", "ภาพแผนภาพแสดงแต่ละส่วนได้ชัดเจน")})
slide(89, "look", P("Diagram", "แผนผัง"),
      [P("A diagram shows WHERE things are.", "แผนผังแสดงว่าสิ่งต่าง ๆ อยู่ที่ไหน"), P("Simple, clear, easy to understand.", "ง่าย ชัดเจน เข้าใจง่าย")],
      [pic("p89-public-park-source.svg")])
slide(90, "point", P("A map of a national park", "แผนที่อุทยานแห่งชาติ"),
      [P("Waterfall · Shelter · Bird watching point · Flower garden", "น้ำตก · ที่พัก · จุดดูนก · สวนดอกไม้"),
       P("A bird's eye view with a simple layout.", "มุมมองแบบตานก วางผังง่าย ๆ")],
      [pic("p90-national-park-source.svg", P("Original redrawn practice map based on textbook p.90, not a scan.", "แผนที่ฝึกวาดใหม่จากหนังสือหน้า 90 ไม่ใช่ภาพสแกน"))],
      tip=P("Try it: draw the way from your home to school.", "ลองดู: วาดทางจากบ้านไปโรงเรียน"))
slide(90, "vote", P("Why do we draw a diagram?", "เราวาดแผนผังเพื่ออะไร"), [AB], [pic("p89-public-park-source.svg")],
      vote={"options": [P("A. To show the layout of a place", "A. แสดงผังของสถานที่"), P("B. To show our feelings", "B. แสดงความรู้สึก")], "answer": 0,
            "why": P("A diagram shows the overall layout of a place.", "แผนผังแสดงผังโดยรวมของสถานที่")})

# Lesson 3: illustrations (p.91 to 93)
slide(91, "look", P("Illustration", "ภาพประกอบ"),
      [P("A picture that tells a story.", "ภาพที่เล่าเรื่อง"), P("It helps readers understand.", "ช่วยให้ผู้อ่านเข้าใจ"),
       P("It makes the story more interesting.", "ทำให้เรื่องน่าสนใจขึ้น")],
      [pic("growing-plants-p91-verified.webp")], lesson=P("Lesson 3: Illustrations", "บทที่ 3: ภาพประกอบ"))
slide(91, "point", P("Steps in pictures", "ขั้นตอนเป็นภาพ"),
      [P("Plant a tree to fight global warming:", "ปลูกต้นไม้ลดโลกร้อน:"),
       P("1 Dig · 2 Plant · 3 Water · 4 Care and fertiliser", "1 ขุด · 2 ปลูก · 3 รดน้ำ · 4 ดูแลและใส่ปุ๋ย")],
      [pic("plant-a-tree-story.webp", P("Read from top left to bottom right: dig, plant, water and care.", "อ่านจากซ้ายบนไปขวาล่าง: ขุด ปลูก รดน้ำ และดูแล")), pic("q-storyboards.svg", P("Practice grid: compare the four sequences.", "แบบฝึกหัด: เปรียบเทียบลำดับทั้งสี่แบบ"))], tip=P("Try drawing the four steps yourself. Compare your drawing with the practice grid.", "ลองวาดทั้งสี่ขั้นตอนด้วยตนเอง แล้วเปรียบเทียบกับภาพในแบบฝึกหัด"))
SLIDES[-1]["gallery"] = True
slide(92, "think", P("Everyone thinks differently", "ทุกคนคิดไม่เหมือนกัน"),
      [P("Draw your ideas.", "วาดความคิดของเรา"), P("Then others understand them easily.", "แล้วคนอื่นจะเข้าใจได้ง่าย")])
slide(93, "look", P("An illustrated story", "เรื่องเล่าที่มีภาพประกอบ"),
      [P("A family trip to the beach: lunch, swimming, playing.", "ครอบครัวไปเที่ยวทะเล: กินข้าว ว่ายน้ำ เล่นด้วยกัน"),
       P("Illustrations make a story clearer and livelier.", "ภาพประกอบทำให้เรื่องชัดเจนและมีชีวิตชีวาขึ้น")])
slide(93, "vote", P("Explain the details of a scene. Which one?", "อธิบายรายละเอียดของฉาก ใช้อะไร"), [AB],
      vote={"options": [P("A. A map", "A. แผนที่"), P("B. Illustrations", "B. ภาพประกอบ")], "answer": 1,
            "why": P("Illustrations show the details of a scene.", "ภาพประกอบแสดงรายละเอียดของฉาก")})
slide(97, "draw", P("Drawing time!", "ถึงเวลาวาดภาพ"),
      [P("Draw a diagram of your dream house.", "วาดแผนผังบ้านในฝัน"), P("Open ✏️ Draw: My dream house", "เปิด ✏️ วาดภาพ: บ้านในฝัน")],
      [pic("house-4.svg")], guide="house")

# ---------------------------------------------------------------- DRAW ALONG (pictures made by tools/make_pictures_unit05_06.py)
GUIDES = [
    {"id": "house", "page": 97, "title": P("My dream house (diagram)", "บ้านในฝัน (แผนผัง)"),
     "imgs": [f"img/unit5/house-{k}.svg" for k in (1, 2, 3, 4)],
     "goal": pic("house-4.svg", P("We draw this!", "เราจะวาดภาพนี้")),
     "names": [P("The outside", "ขอบนอก"), P("The rooms", "ห้องต่าง ๆ"), P("Things from above", "ของมองจากด้านบน"), P("Names and colour", "ชื่อห้องและสี")],
     "steps": [P("Draw a big rectangle: the house from above. Leave a gap for the door.", "วาดสี่เหลี่ยมใหญ่: บ้านมองจากด้านบน เว้นช่องไว้เป็นประตู"),
               P("Draw lines to make the rooms. Leave gaps for doors.", "ลากเส้นแบ่งห้อง เว้นช่องไว้เป็นประตู"),
               P("Draw things from above: a bed is a rectangle, a table is a circle.", "วาดของมองจากด้านบน: เตียงเป็นสี่เหลี่ยม โต๊ะเป็นวงกลม"),
               P("Write the room names. Colour each room. Give your house a name.", "เขียนชื่อห้อง ระบายสีแต่ละห้อง ตั้งชื่อบ้าน")],
     "check": [P("Seen from above (bird's eye view)", "มองจากด้านบน (มุมมองแบบตานก)"), P("Every room has a name", "ทุกห้องมีชื่อ"), P("Bright colours", "สีสดใส")]},
    {"id": "story", "page": 95, "title": P("The little worm (story pictures)", "หนอนน้อยย้ายบ้าน (ภาพประกอบเรื่อง)"),
     "imgs": ["img/unit5/story-1.svg"] + [f"img/unit5/story-{k}-verified.webp" for k in (2, 3, 4)],
     "goal": pic("story-4-verified.webp", P("We draw this!", "เราจะวาดภาพนี้")),
     "names": [P("4 boxes", "4 ช่อง"), P("The start", "ตอนต้น"), P("The middle and the end", "ตอนกลางและตอนจบ"), P("Colour", "ลงสี")],
     "steps": [P("Draw 4 boxes. Number them 1 to 4.", "วาดกรอบ 4 ช่อง ใส่เลข 1 ถึง 4"),
               P("Box 1: the little worm and his mother are hot. Box 2: the rabbit's warren.", "ช่อง 1: หนอนน้อยกับแม่ร้อนมาก ช่อง 2: โพรงกระต่าย"),
               P("Box 3: the worm shouts to Uncle Sun. Box 4: smoke from cars and burning forests.", "ช่อง 3: หนอนตะโกนถามลุงดวงอาทิตย์ ช่อง 4: ควันรถและไฟไหม้ป่า"),
               P("Colour all 4 boxes.", "ระบายสีทั้ง 4 ช่อง")],
     "check": [P("The story is in order", "เรื่องเรียงตามลำดับ"), P("Simple, clear pictures", "ภาพง่ายและชัดเจน"), P("Colour in every box", "ลงสีทุกช่อง")]},
]

# ---------------------------------------------------------------- BOOK ACTIVITIES (book p.94 to 98)
RUBRIC = {
    "title": P("Artwork Evaluation Form", "แบบประเมินผลงานศิลปะ"),
    "cols": [P("Very good (6 marks)", "ดีมาก (6 คะแนน)"), P("Good (4-5 marks)", "ดี (4-5 คะแนน)"), P("Fair (2-3 marks)", "พอใช้ (2-3 คะแนน)"), P("Need to be improved (1 mark)", "ควรปรับปรุง (1 คะแนน)")],
    "rows": [P("Creativity", "ความคิดสร้างสรรค์"), P("Willingness to work", "ความตั้งใจในการทำงาน"), P("Beauty of artwork", "ความสวยงามของผลงาน"),
             P("Using correct materials and equipment", "การใช้วัสดุอุปกรณ์ถูกต้อง"), P("Neatness of the work", "ความเรียบร้อยของผลงาน")],
    "levels": [["21 - 30", P("Very good", "ดีมาก"), "4"], ["18 - 24", P("Good", "ดี"), "3"], ["10 - 17", P("Fair", "พอใช้"), "2"], ["1 - 9", P("Need to be improved", "ควรปรับปรุง"), "1"]],
}
ACTIVITIES = [
    {"num": 1, "page": 94, "marks": 30, "kind": "text",
     "title": P("Once upon a time...", "กาลครั้งหนึ่ง..."),
     "task": P("Tell the story \"Once upon a time, I used to ..., so I never forgot.\" Give it a title and draw a picture.", "เล่าเรื่อง \"กาลครั้งหนึ่ง ฉันเคย... จึงไม่เคยลืม\" ตั้งชื่อเรื่องและวาดภาพ"),
     "steps": [P("Think of a day you never forgot.", "นึกถึงวันที่ไม่เคยลืม"), P("Write a title and a few sentences.", "เขียนชื่อเรื่องและประโยคสั้น ๆ"), P("Draw one picture of the best part.", "วาดภาพตอนที่ดีที่สุด 1 ภาพ")],
     "answer": P("Book example: \"Going to the zoo\". A child gives grass to a giraffe at the fence. It is so cute.",
                 "ตัวอย่างในหนังสือ: \"ไปสวนสัตว์\" เด็กให้หญ้ายีราฟที่รั้ว น่ารักมาก"),
     "scoring": P("30 marks. The teacher uses the Artwork Evaluation Form (p.98).", "30 คะแนน ครูใช้แบบประเมินผลงานศิลปะ (หน้า 98)")},
    {"num": 2, "page": 95, "marks": 30, "kind": "draw", "guide": "story",
     "title": P("The little worm moving his house", "หนอนน้อยย้ายบ้าน"),
     "task": P("Read the story in your book. Draw pictures to tell the story in order.", "อ่านเรื่องในหนังสือ วาดภาพเล่าเรื่องตามลำดับ"),
     "steps": [P("Read the story (p.95).", "อ่านเรื่อง (หน้า 95)"), P("What happens first, next, last?", "อะไรเกิดก่อน ต่อมา และสุดท้าย"), P("Draw one picture for each part.", "วาดภาพ 1 ภาพต่อ 1 ตอน")],
     "answer": P("Book example: 1 the worm is hot in the vineyard with his mother · 2 in the rabbit's warren · 3 he shouts to Uncle Sun · 4 on a grape leaf he sees car smoke and burning forests · 5 he will help stop global warming.",
                 "ตัวอย่างในหนังสือ: 1 หนอนร้อนในไร่องุ่นกับแม่ · 2 ในโพรงกระต่าย · 3 ตะโกนถามลุงดวงอาทิตย์ · 4 บนใบองุ่นเห็นควันรถและไฟไหม้ป่า · 5 ตั้งใจช่วยหยุดภาวะโลกร้อน"),
     "scoring": P("30 marks. The teacher uses the Artwork Evaluation Form (p.98).", "30 คะแนน ครูใช้แบบประเมินผลงานศิลปะ (หน้า 98)")},
    {"num": 3, "page": 97, "marks": 30, "kind": "draw", "guide": "house", "rubric": True,
     "title": P("My dream house", "บ้านในฝัน"),
     "task": P("Draw a diagram of your dream house with all the rooms and things you want. Use bright colours. Give it a name.", "วาดแผนผังบ้านในฝันพร้อมห้องและของที่อยากได้ ใช้สีสดใส ตั้งชื่อบ้าน"),
     "steps": [P("Draw it from above (bird's eye view).", "วาดมองจากด้านบน (มุมมองแบบตานก)"), P("Name every room.", "เขียนชื่อทุกห้อง"), P("Colour it and give it a name.", "ระบายสีและตั้งชื่อ")],
     "example": [pic("house-4.svg", P("A dream house diagram", "แผนผังบ้านในฝัน"))],
     "answer": P("Book example: \"Flower Garden House\", a one-storey house with flowers all around, a summer pavilion and a vegetable and herb garden.",
                 "ตัวอย่างในหนังสือ: \"บ้านสวนดอกไม้\" บ้านชั้นเดียวมีดอกไม้รอบบ้าน ศาลาพักร้อน และสวนผักสมุนไพร"),
     "scoring": P("30 marks. The teacher uses the Artwork Evaluation Form (p.98).", "30 คะแนน ครูใช้แบบประเมินผลงานศิลปะ (หน้า 98)")},
]

# ---------------------------------------------------------------- UNIT TEST (book p.99 to 101), for class review
# Teacher's Edition key: 1c 2a 3d 4b 5c 6b 7d 8a 9c 10d. Book picture options are written in words.
KEY = "cadbcbdacd"
TEST = [
    {"page": 99, "q": P("Which illustration uses a bird's eye view?", "ภาพประกอบใดใช้มุมมองแบบตานก"),
     "options": [P("The family diagram", "แผนภาพครอบครัว"), P("The Frog Prince illustration", "ภาพประกอบเจ้าชายกบ"),
                 P("The diagram of the school building", "แผนผังอาคารเรียน"), P("The illustration for a global warming essay", "ภาพประกอบเรียงความเรื่องโลกร้อน")], "answer": 2,
     "why": P("A diagram of a building is drawn from above.", "แผนผังอาคารวาดจากด้านบน")},
    {"page": 99, "q": P("Which picture suggests night-time?", "ภาพใดบอกว่าเป็นเวลากลางคืน"),
     "options": [P("An owl", "นกฮูก"), P("A tree", "ต้นไม้"), P("An elephant", "ช้าง"), P("A stork", "นกกระสา")], "answer": 0,
     "why": P("Owls come out at night.", "นกฮูกออกหากินตอนกลางคืน")},
    {"page": 99, "q": P("Which picture shows the ending of \"The Tortoise and the Hare\"?", "ภาพใดแสดงตอนจบของ \"กระต่ายกับเต่า\""),
     "options": [P("The two animals talk before the race", "สัตว์สองตัวคุยกันก่อนแข่ง"), P("The hare runs fast at the start", "กระต่ายวิ่งเร็วตอนเริ่ม"),
                 P("The hare sleeps under a tree", "กระต่ายนอนหลับใต้ต้นไม้"), P("The tortoise crosses the finish line first", "เต่าเข้าเส้นชัยก่อน")], "answer": 3,
     "why": P("At the end, the tortoise wins.", "ตอนจบ เต่าชนะ")},
    {"page": 100, "q": P("What is the benefit of drawing a diagram?", "การวาดแผนผังมีประโยชน์อย่างไร"),
     "options": [P("To express the feelings of the picture", "แสดงความรู้สึกของภาพ"), P("To show the overall layout of a place", "แสดงผังโดยรวมของสถานที่"),
                 P("To help understand the story", "ช่วยให้เข้าใจเรื่อง"), P("To explain the important parts of the story", "อธิบายส่วนสำคัญของเรื่อง")], "answer": 1,
     "why": P("A diagram shows where things are in a place.", "แผนผังแสดงว่าสิ่งต่าง ๆ อยู่ที่ไหนในสถานที่")},
    {"page": 100, "q": P("To show each part of a food, which one should you use?", "ถ้าต้องการแสดงแต่ละส่วนของอาหาร ควรใช้อะไร"),
     "options": [P("A map", "แผนที่"), P("A diagram", "แผนผัง"), P("A picture diagram", "ภาพแผนภาพ"), P("A chart", "แผนภูมิ")], "answer": 2,
     "why": P("Like the cake on p.88: a picture diagram shows each part.", "เหมือนเค้กในหน้า 88: ภาพแผนภาพแสดงแต่ละส่วน")},
    {"page": 100, "q": P("What is the best way to explain the details of a scene?", "วิธีใดดีที่สุดในการอธิบายรายละเอียดของฉาก"),
     "options": [P("Drawing pictures", "วาดรูป"), P("Drawing illustrations", "วาดภาพประกอบ"), P("Drawing a map", "วาดแผนที่"), P("Drawing a diagram of the situation", "วาดแผนผังของสถานการณ์")], "answer": 1,
     "why": P("Illustrations give the details of a scene in a story.", "ภาพประกอบให้รายละเอียดของฉากในเรื่อง")},
    {"page": 100, "q": P("The rabbit's house is under the ground. It has a bedroom, a pantry, a dining room, a living room and a toilet. What does this picture tell us?", "บ้านกระต่ายอยู่ใต้ดิน มีห้องนอน ห้องเก็บอาหาร ห้องรับประทานอาหาร ห้องนั่งเล่น และห้องน้ำ ภาพนี้บอกอะไรเรา"),
     "options": [P("The rabbit house has two rooms.", "บ้านกระต่ายมีสองห้อง"), P("The rabbit relaxes by listening to music.", "กระต่ายพักผ่อนด้วยการฟังเพลง"),
                 P("The rabbit likes to eat strawberries.", "กระต่ายชอบกินสตรอว์เบอร์รี"), P("The rabbit lives in the ground.", "กระต่ายอาศัยอยู่ใต้ดิน")], "answer": 3,
     "why": P("The whole house is under the ground.", "บ้านทั้งหลังอยู่ใต้ดิน")},
    {"page": 101, "q": P("Which storyboard shows the correct arrangement for the story?", "สตอรีบอร์ดใดจัดลำดับเรื่องได้ถูกต้อง"), "img": "img/unit5/q-storyboards.svg",
     "options": [P("Picture A", "ภาพ A"), P("Picture B", "ภาพ B"), P("Picture C", "ภาพ C"), P("Picture D", "ภาพ D")], "answer": 0,
     "why": P("Dig the hole, place the sapling and cover its roots with soil, water it, then imagine the mature tree.", "ขุดหลุม วางต้นกล้าแล้วกลบดินให้คลุมราก รดน้ำ จากนั้นนึกภาพต้นไม้ที่โตเต็มที่")},
    {"page": 101, "q": P("Which one shows a view from above?", "ข้อใดแสดงมุมมองจากด้านบน"),
     "options": [P("A tortoise seen from the side", "เต่าที่มองจากด้านข้าง"), P("A boy seen from the front", "เด็กผู้ชายที่มองจากด้านหน้า"),
                 P("A rabbit seen from the top: head, ears and back", "กระต่ายที่มองจากด้านบน: หัว หู และหลัง"), P("A carrot lying on its side", "แครอทที่วางตะแคง")], "answer": 2,
     "why": P("From the top you see the head, ears and back.", "มองจากด้านบนจะเห็นหัว หู และหลัง")},
    {"page": 101, "q": P("What is the benefit of drawing to express ideas?", "การวาดภาพเพื่อสื่อความคิดมีประโยชน์อย่างไร"),
     "options": [P("To win the praise of others", "เพื่อให้ได้คำชม"), P("To know where everything is", "เพื่อรู้ว่าทุกอย่างอยู่ที่ไหน"),
                 P("To make the artist famous", "เพื่อให้ศิลปินมีชื่อเสียง"), P("To make others clearly understand the ideas", "ทำให้คนอื่นเข้าใจความคิดได้ชัดเจน")], "answer": 3,
     "why": P("Pictures help others understand our ideas.", "ภาพช่วยให้คนอื่นเข้าใจความคิดของเรา")},
]
assert "".join("abcd"[q["answer"]] for q in TEST) == KEY, "Test answers do not match the Teacher's Edition key"

# ---------------------------------------------------------------- CLASS GAMES (option 0 is the right answer; the game shuffles)
QUIZ = [
    {"q": P("A map is drawn from a...", "แผนที่วาดจาก..."), "options": [P("bird's eye view", "มุมมองแบบตานก"), P("side view", "มุมด้านข้าง"), P("worm's view", "มุมของหนอน"), P("close-up", "ภาพระยะใกล้")]},
    {"q": P("From above, a round table looks like a...", "มองจากด้านบน โต๊ะกลมดูเป็น..."), "options": [P("circle", "วงกลม"), P("triangle", "สามเหลี่ยม"), P("line", "เส้น"), P("star", "ดาว")]},
    {"q": P("A picture that tells a story is an...", "ภาพที่เล่าเรื่องเรียกว่า..."), "options": [P("illustration", "ภาพประกอบ"), P("eraser", "ยางลบ"), P("outline", "เส้นรอบนอก"), P("shadow", "เงา")]},
    {"q": P("A diagram shows...", "แผนผังแสดง..."), "options": [P("where things are", "ตำแหน่งของสิ่งต่าง ๆ"), P("feelings", "ความรู้สึก"), P("sounds", "เสียง"), P("smells", "กลิ่น")]},
    {"q": P("Show the parts of a cake. Use a...", "แสดงส่วนผสมของเค้ก ใช้..."), "options": [P("picture diagram", "ภาพแผนภาพ"), P("map", "แผนที่"), P("sculpture", "งานปั้น"), P("shadow", "เงา")]},
    {"q": P("A list of names next to a picture is a...", "รายชื่อข้างภาพเรียกว่า..."), "options": [P("key", "คำอธิบายสัญลักษณ์"), P("door", "ประตู"), P("frame", "กรอบ"), P("brush", "พู่กัน")]},
    {"q": P("Practice drawings should be...", "ภาพที่ฝึกวาดควร..."), "options": [P("simple", "ง่าย"), P("very detailed", "ละเอียดมาก"), P("all black", "ดำทั้งหมด"), P("tiny", "เล็กจิ๋ว")]},
    {"q": P("A good diagram is...", "แผนผังที่ดี..."), "options": [P("clear", "ชัดเจน"), P("messy", "ยุ่งเหยิง"), P("complicated", "ซับซ้อน"), P("dark", "มืด")]},
    {"q": P("Dig, plant, water, care. These pictures show a...", "ขุด ปลูก รดน้ำ ดูแล ภาพเหล่านี้แสดง..."), "options": [P("process", "ขั้นตอน"), P("map", "แผนที่"), P("key", "คำอธิบายสัญลักษณ์"), P("shadow", "เงา")]},
    {"q": P("Illustrations make a story...", "ภาพประกอบทำให้เรื่อง..."), "options": [P("livelier", "มีชีวิตชีวาขึ้น"), P("shorter", "สั้นลง"), P("harder", "ยากขึ้น"), P("quieter", "เงียบลง")]},
    {"q": P("A room to keep food in is a...", "ห้องเก็บอาหารเรียกว่า..."), "options": [P("pantry", "ห้องเก็บอาหาร"), P("toilet", "ห้องน้ำ"), P("bedroom", "ห้องนอน"), P("shelter", "ที่พัก")]},
    {"q": P("Which animal suggests night-time?", "สัตว์ใดบอกว่าเป็นกลางคืน"), "options": [P("owl", "นกฮูก"), P("elephant", "ช้าง"), P("stork", "นกกระสา"), P("hen", "ไก่")]},
]
MATCH = [
    [P("Diagram", "แผนผัง"), P("where things are", "ตำแหน่งของสิ่งต่าง ๆ")],
    [P("Illustration", "ภาพประกอบ"), P("tells a story", "เล่าเรื่อง")],
    [P("Picture diagram", "ภาพแผนภาพ"), P("shows the parts", "แสดงส่วนประกอบ")],
    [P("Bird's eye view", "มุมมองแบบตานก"), P("looking down", "มองลงมา")],
    [P("Key", "คำอธิบายสัญลักษณ์"), P("list of names", "รายชื่อ")],
    [P("Layout", "การวางผัง"), P("how a place is arranged", "การจัดวางสถานที่")],
    [P("Pantry", "ห้องเก็บอาหาร"), P("keeps food", "เก็บอาหาร")],
    [P("Simplify", "ทำให้ง่ายขึ้น"), P("make it easier", "ทำให้ง่าย")],
]

unit = {
    "unit": "05",
    "title": P("Meaning in Pictures", "ความหมายในภาพ"),
    "pages": "p.81 to 102",
    "indicator": P("Create visual art works in the form of diagrams, plans and illustrations to convey thoughts or various incidents. (AR1.1)",
                   "สร้างงานทัศนศิลป์เป็นแผนภาพ แผนผัง และภาพประกอบ เพื่อถ่ายทอดความคิดหรือเรื่องราวต่าง ๆ (ศ 1.1)"),
    "build": SITE_BUILD,
    "drawTab": {"e": "✏️", "en": "Draw", "th": "วาดภาพ"},
    "studio": P("✏️ Drawing studio", "ฝึกวาดภาพ"),
    "materials": MATERIALS,
    "vocabPage": 81,
    "vocab": VOCAB,
    "slides": SLIDES,
    "guides": GUIDES,
    "activities": ACTIVITIES,
    "rubric": RUBRIC,
    "test": {"pages": "p.99 to 101", "questions": TEST},
    "quiz": QUIZ,
    "match": MATCH,
}

with open(os.path.join(ROOT, "content", "unit05.json"), "w", encoding="utf-8") as f:
    json.dump(unit, f, ensure_ascii=False, indent=1)
print(f"Wrote content/unit05.json: {len(SLIDES)} slides, {len(GUIDES)} draw-along guides, {len(ACTIVITIES)} activities, {len(TEST)} test questions.")
