"""Builds content/unit06.json for Unit 6: Visual Arts Reflect Lives.

Book: Think Big Visual Arts Grade 6 (IAD), printed pages 103 to 119.
Every text is a pair: ["English", "Thai"]. English is very short and simple.
Pictures: our own drawings (SVG) in img/unit6/, made by tools/make_pictures_unit05_06.py. No book photos.
Run:  python3 tools/build_unit06.py      (then python3 tools/check_unit.py 06)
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
    d = {"img": "img/unit6/" + img}
    assert os.path.exists(os.path.join(ROOT, d["img"])), img
    if cap:
        d["cap"] = cap
    return d


ROUTINES = {
    "start": P("UNIT 6", "หน่วยที่ 6"),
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
        {"fig": "matBook", "name": P("Arts book", "หนังสือศิลปะ"), "note": P("We work in the book on p.112 to 115.", "เราจะทำงานในหนังสือหน้า 112 ถึง 115")},
        {"fig": "matPencil", "name": P("Pencil", "ดินสอ"), "note": P("Draw light lines first.", "วาดเส้นเบา ๆ ก่อน")},
        {"fig": "matEraser", "name": P("Eraser", "ยางลบ"), "note": P("Rub out lines you do not need.", "ลบเส้นที่ไม่ต้องการ")},
        {"fig": "matSharpener", "name": P("Sharpener", "กบเหลาดินสอ"), "note": P("A sharp pencil makes neat patterns.", "ดินสอแหลมช่วยให้วาดลวดลายได้เรียบร้อย")},
    ],
    "recTitle": P("🎨 Colours: we use", "สีที่เราใช้"),
    "recommend": {"fig": "matColourPencils", "name": P("Colour pencils", "สีไม้"),
                  "why": [P("Good for small Thai patterns.", "เหมาะกับลวดลายไทยเล็ก ๆ"),
                          P("Press softly for light, harder for dark.", "กดเบาได้สีอ่อน กดแรงได้สีเข้ม"),
                          P("Quick and clean in class.", "ใช้เร็วและสะอาดในห้องเรียน")],
                  "example": pic("lotus-4.svg", P("A lotus pattern in gold colours", "ลายบัวสีทอง"))},
}

# ---------------------------------------------------------------- WORDS (book p.103; Thai meanings from the book)
VOCAB = [
    ["Ancient", "(adj.)", "แก่ เก่าแก่ โบราณ", P("Thai art is ancient.", "ศิลปะไทยเก่าแก่มาก"), "🏺"],
    ["Craftsman", "(n.)", "ช่างฝีมือ", P("The craftsman paints umbrellas.", "ช่างฝีมือวาดลายร่ม"), "🧑‍🎨"],
    ["Inspiration", "(n.)", "แรงบันดาลใจ การกระตุ้น", P("Religion was an inspiration for artists.", "ศาสนาเป็นแรงบันดาลใจของศิลปิน"), "💡"],
    ["Intricate", "(adj.)", "ที่ซับซ้อน ประณีต", P("Lai Thai patterns are intricate.", "ลายไทยประณีตมาก"), "🌀"],
    ["Stucco", "(n.)", "ปูนปั้น", P("The chedi base has stucco lotus petals.", "ฐานเจดีย์มีกลีบบัวปูนปั้น"), "🏛️"],
    ["Pottery", "(n.)", "เครื่องปั้นดินเผา ภาชนะดินเผา", P("Grandma cooks in a clay pot.", "คุณยายทำอาหารในหม้อดิน"), "🍯"],
    ["Earthenware", "(n.)", "เครื่องใช้ที่ทำด้วยดินเผา", P("We eat from earthenware bowls.", "เรากินข้าวจากชามดินเผา"), "🥣"],
    ["Elevate", "(v.)", "ยกระดับ ปรับให้สูงขึ้น", P("Houses by the river are elevated on stilts.", "บ้านริมแม่น้ำยกสูงบนเสา"), "⬆️"],
    ["Preserve", "(v.)", "ทำให้คงอยู่ สงวน อนุรักษ์", P("We preserve old art for the future.", "เราอนุรักษ์ศิลปะเก่าไว้ให้อนาคต"), "🛡️"],
    ["Unique", "(adj.), (n.)", "ที่เป็นหนึ่ง ที่พิเศษ เอกลักษณ์", P("Each region has unique cloth.", "แต่ละภาคมีผ้าที่เป็นเอกลักษณ์"), "⭐"],
]

# ---------------------------------------------------------------- LESSON SLIDES (book p.104 to 111)
SLIDES = []


def slide(page, routine, title, lines, pics=(), vote=None, tip=None, lesson=None, guide=None):
    s = {"page": page, "routine": ROUTINES[routine], "title": title, "lines": list(lines), "pics": list(pics)}
    for k, v in (("lesson", lesson), ("guide", guide), ("vote", vote), ("tip", tip)):
        if v:
            s[k] = v
    SLIDES.append(s)


# Lesson 1: art in our lives (p.104 to 106)
slide(104, "start", P("Visual arts reflect lives", "ทัศนศิลป์สะท้อนชีวิต"),
      [P("Art shows how people live.", "ศิลปะแสดงวิถีชีวิตของผู้คน"), P("Work · Beliefs · Festivals", "การทำงาน · ความเชื่อ · เทศกาล")],
      [pic("lanna-lantern-illustrative.webp", P("Illustrative example: Lanna paper lantern", "ตัวอย่างภาพประกอบ: โคมกระดาษล้านนา"))], lesson=P("Lesson 1: Art in our lives", "บทที่ 1: ศิลปะในชีวิต"))
slide(104, "think", P("Art near you", "ศิลปะใกล้ตัว"),
      [P("What art can you find in your home or town?", "เราพบศิลปะอะไรบ้างในบ้านหรือในเมือง"), P("Tell a friend.", "บอกเพื่อน")])
slide(105, "look", P("Old art, passed down", "ศิลปะเก่าแก่ที่สืบทอดกันมา"),
      [P("Thai art is ancient.", "ศิลปะไทยเก่าแก่มาก"), P("It comes from beliefs, religion and the land.", "มาจากความเชื่อ ศาสนา และสภาพพื้นที่")])
slide(105, "point", P("Art in everyday things", "ศิลปะในของใช้ทุกวัน"),
      [P("Fishing tools · Bowls · Wicker baskets · Houses · Temples", "เครื่องมือจับปลา · ชาม · ตะกร้าสาน · บ้าน · วัด")],
      tip=P("Look at the pictures in your book on p.105 and 106.", "ดูภาพในหนังสือหน้า 105 และ 106"))
slide(106, "look", P("Useful AND beautiful", "มีประโยชน์และสวยงาม"),
      [P("Painted umbrellas and woven cloth help people earn a living.", "ร่มทาสีและผ้าทอช่วยให้คนหาเลี้ยงชีพ"),
       P("Fishing tools catch fish for food or to sell.", "เครื่องมือจับปลาใช้จับปลาไว้กินหรือขาย"),
       P("This know-how is folk wisdom (ภูมิปัญญาท้องถิ่น).", "ความรู้นี้คือภูมิปัญญาท้องถิ่น")])
slide(106, "vote", P("Folk wisdom art uses...", "งานศิลปะภูมิปัญญาท้องถิ่นใช้..."), [AB],
      vote={"options": [P("A. Local materials and tools", "A. วัสดุและเครื่องมือในท้องถิ่น"), P("B. Only new machines", "B. เครื่องจักรใหม่เท่านั้น")], "answer": 0,
            "why": P("Folk wisdom uses local materials and tools.", "ภูมิปัญญาท้องถิ่นใช้วัสดุและเครื่องมือในท้องถิ่น")})

# Lesson 2: art and religion (p.107 to 109)
slide(107, "look", P("Religion inspires art", "ศาสนาเป็นแรงบันดาลใจของศิลปะ"),
      [P("In the past, religion was a big inspiration.", "ในอดีต ศาสนาเป็นแรงบันดาลใจสำคัญ"),
       P("Lai Thai patterns are intricate and unique to Thailand.", "ลายไทยประณีตและเป็นเอกลักษณ์ของไทย")],
      [pic("p107-motifs-illustrative.webp", P("Illustrative reconstructions: carved stucco, wood and decorated glass.", "ภาพจำลองเพื่อการเรียนรู้: ลายปูนปั้น ไม้แกะสลัก และกระจกประดับ"))], lesson=P("Lesson 2: Art and religion", "บทที่ 2: ศิลปะกับศาสนา"))
slide(108, "point", P("The lotus pattern", "ลายบัว"),
      [P("Stucco petals around the base of a chedi or a Buddha statue.", "กลีบบัวปูนปั้นรอบฐานเจดีย์หรือฐานพระพุทธรูป"),
       P("The shape comes from lotus petals.", "รูปทรงมาจากกลีบดอกบัว")],
      [pic("lotus-4.svg")])
slide(108, "point", P("More religious art", "ศิลปะทางศาสนาอื่น ๆ"),
      [P("Wood carving · Monks' alms bowls · Candle carving for Khao Phansa · Murals", "งานแกะสลักไม้ · บาตรพระ · การแกะสลักเทียนเข้าพรรษา · จิตรกรรมฝาผนัง")])
slide(108, "vote", P("Candle carving for Khao Phansa comes from...", "การแกะสลักเทียนเข้าพรรษามาจาก..."), [AB],
      vote={"options": [P("A. Religious belief", "A. ความเชื่อทางศาสนา"), P("B. Dining culture", "B. วัฒนธรรมการกิน")], "answer": 0,
            "why": P("It is made for a Buddhist day.", "ทำเพื่อวันสำคัญทางพุทธศาสนา")})
slide(109, "look", P("Temples keep art", "วัดช่วยเก็บรักษาศิลปะ"),
      [P("Each region's religious art looks different.", "ศิลปะทางศาสนาแต่ละภาคดูต่างกัน"),
       P("People visit temples to rest and calm their minds.", "ผู้คนไปวัดเพื่อพักผ่อนและทำจิตใจให้สงบ"),
       P("We help: keep the temple clean.", "เราช่วยได้: รักษาความสะอาดวัด")])

# Lesson 3: art and local culture (p.110 to 111)
slide(110, "look", P("Each region is special", "แต่ละภาคมีเอกลักษณ์"),
      [P("Phi Ta Khon masks (Loei)", "หน้ากากผีตาโขน (เลย)"), P("Wrist-binding (north-east)", "การผูกข้อมือ (ภาคอีสาน)"),
       P("Yi Peng lanterns (Chiang Mai, north)", "โคมยี่เป็ง (เชียงใหม่ ภาคเหนือ)")],
      [pic("lantern-4.svg")], lesson=P("Lesson 3: Art and local culture", "บทที่ 3: ศิลปะกับวัฒนธรรมท้องถิ่น"))
slide(111, "look", P("Houses fit the land", "บ้านเหมาะกับพื้นที่"),
      [P("Near a river: a house on stilts.", "ริมแม่น้ำ: บ้านใต้ถุนสูง"), P("In the hills: a house with a basement.", "บนเนินเขา: บ้านมีห้องใต้ดิน")],
      [pic("p111-housing-illustrative.webp", P("Original illustration of two house settings.", "ภาพประกอบใหม่ของบ้านในสภาพแวดล้อมสองแบบ"))])
slide(111, "vote", P("What decides the style of houses?", "อะไรเป็นตัวกำหนดแบบบ้าน"), [AB], [pic("p111-housing-illustrative.webp", P("Original illustration of two house settings.", "ภาพประกอบใหม่ของบ้านในสภาพแวดล้อมสองแบบ"))],
      vote={"options": [P("A. Clothing", "A. การแต่งกาย"), P("B. Geography (the land)", "B. ภูมิศาสตร์ (สภาพพื้นที่)")], "answer": 1,
            "why": P("Houses are built to fit the land.", "บ้านสร้างให้เหมาะกับสภาพพื้นที่")})
slide(111, "point", P("Food and clothes", "อาหารและเสื้อผ้า"),
      [P("Food: earthenware and pottery.", "อาหาร: เครื่องปั้นดินเผา"), P("Clothes: hand-woven cloth. Each area has its own design.", "เสื้อผ้า: ผ้าทอมือ แต่ละพื้นที่มีลายของตัวเอง"),
       P("Let's preserve this art for the future!", "มาอนุรักษ์ศิลปะเหล่านี้ไว้ให้อนาคต")])
slide(114, "draw", P("Drawing time!", "ถึงเวลาวาดภาพ"),
      [P("Draw a lotus pattern or a Yi Peng lantern.", "วาดลายบัวหรือโคมยี่เป็ง"), P("Open ✏️ Draw", "เปิด ✏️ วาดภาพ")],
      [pic("lotus-4.svg"), pic("lantern-4.svg")], guide="lotus")

# ---------------------------------------------------------------- DRAW ALONG (pictures made by tools/make_pictures_unit05_06.py)
GUIDES = [
    {"id": "lotus", "page": 114, "title": P("Lotus pattern", "ลายบัว"),
     "imgs": [f"img/unit6/lotus-{k}.svg" for k in (1, 2, 3, 4)],
     "goal": pic("lotus-4.svg", P("We draw this!", "เราจะวาดภาพนี้")),
     "names": [P("Guide lines", "เส้นนำ"), P("Big petals", "กลีบใหญ่"), P("Inside petals", "กลีบใน"), P("Colour", "ลงสี")],
     "steps": [P("Draw 3 long lines: one at the top, two at the bottom.", "ลากเส้นยาว 3 เส้น: ด้านบน 1 เส้น ด้านล่าง 2 เส้น"),
               P("Draw a row of tall petals with pointed tips.", "วาดกลีบสูงปลายแหลมเรียงเป็นแถว"),
               P("Draw a smaller petal inside each big petal.", "วาดกลีบเล็กข้างในกลีบใหญ่ทุกกลีบ"),
               P("Colour the petals gold and yellow.", "ระบายกลีบเป็นสีทองและสีเหลือง")],
     "check": [P("Petals the same size", "กลีบขนาดเท่ากัน"), P("Pointed tips", "ปลายแหลม"), P("Neat colour", "ลงสีเรียบร้อย")]},
    {"id": "lantern", "page": 115, "title": P("Yi Peng lantern", "โคมยี่เป็ง"),
     "imgs": [f"img/unit6/lantern-{k}.svg" for k in (1, 2, 3, 4)],
     "goal": pic("lantern-4.svg", P("We draw this!", "เราจะวาดภาพนี้")),
     "names": [P("Lantern shape", "รูปโคม"), P("Ring and flame", "วงและเปลวไฟ"), P("Pattern", "ลวดลาย"), P("Night sky", "ท้องฟ้ายามค่ำคืน")],
     "steps": [P("Draw a tall, round lantern shape.", "วาดรูปโคมสูงมน"),
               P("Add a ring at the bottom and a small flame under it.", "เติมวงที่ด้านล่าง และเปลวไฟเล็ก ๆ ข้างใต้"),
               P("Draw lines and a simple Thai pattern on the lantern.", "ลากเส้นและวาดลายไทยง่าย ๆ บนโคม"),
               P("Colour a dark night sky, stars and a warm glow.", "ระบายท้องฟ้ามืด ดาว และแสงอุ่น ๆ")],
     "check": [P("Lantern is big", "โคมใหญ่ชัดเจน"), P("A pattern on it", "มีลวดลาย"), P("Night colours", "ใช้สีกลางคืน")]},
]

# ---------------------------------------------------------------- BOOK ACTIVITIES (book p.112 to 115)
ACTIVITIES = [
    {"num": 1, "page": 112, "marks": 20, "kind": "text",
     "title": P("Look and answer", "ดูภาพและตอบคำถาม"),
     "task": P("Look at the 2 pictures in your book (woven cloth and a fishing trap). Answer 2 questions for each.", "ดูภาพ 2 ภาพในหนังสือ (ผ้าทอและลอบจับปลา) ตอบคำถามภาพละ 2 ข้อ"),
     "steps": [P("What folk wisdom does it show?", "แสดงภูมิปัญญาด้านใด"), P("How is it useful?", "มีประโยชน์อย่างไร")],
     "answer": P("1.1 Cloth making: we weave cloth to wear in daily life. 1.2 Career work: to catch fish for food or to sell.",
                 "1.1 การทอผ้า: ทอผ้าเพื่อสวมใส่ในชีวิตประจำวัน 1.2 การประกอบอาชีพ: จับปลาไว้กินหรือขาย"),
     "scoring": P("20 marks: 10 marks for each picture.", "20 คะแนน: ภาพละ 10 คะแนน")},
    {"num": 2, "page": 113, "marks": 20, "kind": "text",
     "title": P("Art from religion", "ศิลปะจากศาสนา"),
     "task": P("Circle the pictures in your book that show art from religion.", "วงกลมภาพในหนังสือที่แสดงศิลปะจากศาสนา"),
     "steps": [P("Look at each picture.", "ดูภาพทีละภาพ"), P("Is it used for religion? (temple, monk, Buddha statue, festival)", "ใช้ในทางศาสนาไหม (วัด พระ พระพุทธรูป ประเพณี)"), P("Circle it.", "วงกลม")],
     "answer": P("Circle the art used for religion, like candle carving, alms bowls, murals and lotus bases.",
                 "วงกลมงานศิลปะที่ใช้ในทางศาสนา เช่น การแกะสลักเทียน บาตรพระ จิตรกรรมฝาผนัง ฐานบัว"),
     "scoring": P("20 marks: 5 marks for each picture.", "20 คะแนน: ภาพละ 5 คะแนน")},
    {"num": 3, "page": 114, "marks": 20, "kind": "draw", "guide": "lotus",
     "title": P("Art of faith", "ศิลปะแห่งศรัทธา"),
     "task": P("Look at a temple or religious place near you. Draw art that shows faith. Write a caption.", "สังเกตวัดหรือศาสนสถานใกล้บ้าน วาดงานศิลปะที่แสดงความศรัทธา เขียนคำบรรยายภาพ"),
     "steps": [P("What art did you see? (stairs, patterns, statues)", "เห็นศิลปะอะไรบ้าง (บันได ลวดลาย รูปปั้น)"), P("Draw it.", "วาด"), P("Write a caption under it.", "เขียนคำบรรยายใต้ภาพ")],
     "example": [pic("lotus-4.svg", P("Idea: a lotus pattern", "ไอเดีย: ลายบัว"))],
     "answer": P("Book example: Naga stairs in front of a temple, decorated with colourful glass.", "ตัวอย่างในหนังสือ: บันไดนาคหน้าวัด ประดับด้วยกระจกสี"),
     "scoring": P("20 marks: drawing 10 marks, caption 10 marks.", "20 คะแนน: ภาพ 10 คะแนน คำบรรยาย 10 คะแนน")},
    {"num": 4, "page": 115, "marks": 30, "kind": "draw", "guide": "lantern",
     "title": P("Art from local culture", "ศิลปะจากวัฒนธรรมท้องถิ่น"),
     "task": P("Draw art from a local culture or tradition. Then answer the 3 questions.", "วาดงานศิลปะจากวัฒนธรรมหรือประเพณีท้องถิ่น แล้วตอบคำถาม 3 ข้อ"),
     "steps": [P("What is the art in your picture?", "งานศิลปะในภาพคืออะไร"), P("Which culture or tradition is it from?", "มาจากวัฒนธรรมหรือประเพณีใด"), P("How do you feel about it?", "รู้สึกอย่างไรกับงานนี้")],
     "example": [pic("lantern-4.svg", P("Idea: a Yi Peng lantern", "ไอเดีย: โคมยี่เป็ง"))],
     "answer": P("Book example: a basket made from natural materials for a merit-making ceremony. \"I feel proud that people use natural materials to make it.\"",
                 "ตัวอย่างในหนังสือ: ภาชนะจากวัสดุธรรมชาติสำหรับพิธีทำบุญ \"ฉันภูมิใจที่คนนำวัสดุธรรมชาติมาทำ\""),
     "scoring": P("30 marks: drawing 15 marks, the 3 answers 15 marks (5 each).", "30 คะแนน: ภาพ 15 คะแนน คำตอบ 3 ข้อ 15 คะแนน (ข้อละ 5)")},
]

# ---------------------------------------------------------------- UNIT TEST (book p.116 to 118), for class review
# Teacher's Edition key: 1a 2b 3d 4c 5c 6b 7a 8d 9b 10a.
# Q8 is left out: it needs the book photo (see content/CHECK-ME.md). Book picture options are written in words.
KEY = {1: "a", 2: "b", 3: "d", 4: "c", 5: "c", 6: "b", 7: "a", 9: "b", 10: "a"}
TEST = [
    {"n": 1, "page": 116, "q": P("Which piece of visual art is a fishing tool?", "งานทัศนศิลป์ใดเป็นเครื่องมือจับปลา"),
     "options": [P("A fishing trap woven from bamboo", "ลอบจับปลาที่สานจากไม้ไผ่"), P("A painted umbrella", "ร่มทาสี"), P("A clay water jar", "โอ่งดินเผา"), P("A sticky rice basket", "กระติบข้าวเหนียว")], "answer": 0,
     "why": P("A fishing trap catches fish.", "ลอบใช้จับปลา")},
    {"n": 2, "page": 116, "q": P("What visual artwork is influenced by religious belief?", "งานทัศนศิลป์ใดได้รับอิทธิพลจากความเชื่อทางศาสนา"),
     "options": [P("The high basement of a Thai house", "ใต้ถุนสูงของบ้านไทย"), P("The Phansa candle carving", "การแกะสลักเทียนพรรษา"),
                 P("Earthenware dining plates", "ภาชนะดินเผาสำหรับกินอาหาร"), P("Making clothes and blankets", "การทำเสื้อผ้าและผ้าห่ม")], "answer": 1,
     "why": P("Candle carving is for a Buddhist day.", "การแกะสลักเทียนทำเพื่อวันสำคัญทางพุทธศาสนา")},
    {"n": 3, "page": 116, "q": P("What decides the style of houses in each local area?", "อะไรเป็นตัวกำหนดรูปแบบบ้านในแต่ละท้องถิ่น"),
     "options": [P("Belief and religious faith", "ความเชื่อและศรัทธาทางศาสนา"), P("Clothing culture", "วัฒนธรรมการแต่งกาย"), P("Dining culture", "วัฒนธรรมการกิน"), P("Geographical features", "ลักษณะทางภูมิศาสตร์")], "answer": 3,
     "why": P("Stilts near rivers, basements in the hills: the land decides.", "ใต้ถุนสูงริมน้ำ ห้องใต้ดินบนเนินเขา: สภาพพื้นที่เป็นตัวกำหนด")},
    {"n": 4, "page": 117, "q": P("Which artwork reflects local culture?", "งานศิลปะใดสะท้อนวัฒนธรรมท้องถิ่น"),
     "options": [P("A plastic water bottle", "ขวดน้ำพลาสติก"), P("A phone case from a shop", "เคสโทรศัพท์จากร้าน"),
                 P("Phi Ta Khon masks at a festival in Loei", "หน้ากากผีตาโขนในเทศกาลที่จังหวัดเลย"), P("A school bag", "กระเป๋านักเรียน")], "answer": 2,
     "why": P("Phi Ta Khon is a local festival.", "ผีตาโขนเป็นประเพณีท้องถิ่น")},
    {"n": 5, "page": 117, "q": P("What influences the visual art in each local area?", "อะไรมีอิทธิพลต่องานทัศนศิลป์ในแต่ละท้องถิ่น"),
     "options": [P("The language used there", "ภาษาที่ใช้"), P("How many people live there", "จำนวนประชากร"),
                 P("The way of life of the people", "วิถีชีวิตของผู้คน"), P("How the people look", "รูปร่างหน้าตาของผู้คน")], "answer": 2,
     "why": P("Art reflects the way people live.", "ศิลปะสะท้อนวิถีชีวิตของผู้คน")},
    {"n": 6, "page": 117, "q": P("A picture shows people painting paper umbrellas to sell. What way of life does it show?", "ภาพแสดงคนวาดลายร่มกระดาษเพื่อขาย แสดงวิถีชีวิตด้านใด"),
     "options": [P("Religious belief", "ความเชื่อทางศาสนา"), P("Pursuing a career", "การประกอบอาชีพ"), P("Housing", "ที่อยู่อาศัย"), P("Making clothes and blankets", "การทำเสื้อผ้าและผ้าห่ม")], "answer": 1,
     "why": P("Making umbrellas to sell is their job.", "การทำร่มขายคืออาชีพของพวกเขา")},
    {"n": 7, "page": 117, "q": P("What is important when making folk wisdom art?", "สิ่งใดสำคัญในการสร้างงานศิลปะภูมิปัญญาท้องถิ่น"),
     "options": [P("Using local materials and tools", "ใช้วัสดุและเครื่องมือในท้องถิ่น"), P("Making it modern and unique", "ทำให้ทันสมัยและแปลกใหม่"),
                 P("Selling it at a market", "ขายที่ตลาด"), P("Mixing Thai and foreign culture", "ผสมวัฒนธรรมไทยและต่างชาติ")], "answer": 0,
     "why": P("Folk wisdom uses what we have locally.", "ภูมิปัญญาท้องถิ่นใช้สิ่งที่มีในท้องถิ่น")},
    {"n": 9, "page": 118, "q": P("How can you help keep Thai art in your local area?", "เราช่วยรักษาศิลปะไทยในท้องถิ่นได้อย่างไร"),
     "options": [P("Build houses in a western style", "สร้างบ้านแบบตะวันตก"), P("Keep the temple clean", "รักษาความสะอาดวัด"),
                 P("Wear modern, fashionable clothes", "สวมเสื้อผ้าทันสมัย"), P("Make a law to stop people buying and selling art", "ออกกฎหมายห้ามซื้อขายงานศิลปะ")], "answer": 1,
     "why": P("A clean temple keeps its art safe.", "วัดที่สะอาดช่วยรักษางานศิลปะ")},
    {"n": 10, "page": 118, "q": P("Which shows the beliefs and traditions of the North?", "ข้อใดแสดงความเชื่อและประเพณีของภาคเหนือ"),
     "options": [P("Yi Peng lanterns in the night sky", "โคมยี่เป็งบนท้องฟ้ายามค่ำคืน"), P("Phi Ta Khon masks", "หน้ากากผีตาโขน"),
                 P("The Chak Phra festival", "ประเพณีชักพระ"), P("The fireball festival", "ประเพณีบั้งไฟ")], "answer": 0,
     "why": P("Yi Peng is a tradition of the North (Chiang Mai).", "ยี่เป็งเป็นประเพณีของภาคเหนือ (เชียงใหม่)")},
]
for q in TEST:
    assert "abcd"[q["answer"]] == KEY[q.pop("n")], q["q"][0]

# ---------------------------------------------------------------- CLASS GAMES (option 0 is the right answer; the game shuffles)
QUIZ = [
    {"q": P("Thai art comes from beliefs, religion and the...", "ศิลปะไทยมาจากความเชื่อ ศาสนา และ..."), "options": [P("land", "สภาพพื้นที่"), P("internet", "อินเทอร์เน็ต"), P("moon", "ดวงจันทร์"), P("shops", "ร้านค้า")]},
    {"q": P("A fishing trap is used to...", "ลอบใช้..."), "options": [P("catch fish", "จับปลา"), P("cook rice", "หุงข้าว"), P("carry water", "ใส่น้ำ"), P("make music", "เล่นดนตรี")]},
    {"q": P("Woven cloth is for...", "ผ้าทอใช้สำหรับ..."), "options": [P("wearing", "สวมใส่"), P("eating", "กิน"), P("fishing", "จับปลา"), P("lighting", "ให้แสงสว่าง")]},
    {"q": P("The lotus pattern comes from lotus...", "ลายบัวมาจาก...ของดอกบัว"), "options": [P("petals", "กลีบ"), P("roots", "ราก"), P("seeds", "เมล็ด"), P("water", "น้ำ")]},
    {"q": P("Yi Peng lanterns are from the...", "โคมยี่เป็งมาจาก..."), "options": [P("North", "ภาคเหนือ"), P("South", "ภาคใต้"), P("East", "ภาคตะวันออก"), P("West", "ภาคตะวันตก")]},
    {"q": P("Phi Ta Khon masks are from...", "หน้ากากผีตาโขนมาจาก..."), "options": [P("Loei", "เลย"), P("the sea", "ทะเล"), P("a shop", "ร้านค้า"), P("a phone", "โทรศัพท์")]},
    {"q": P("Near a river, houses stand on...", "ริมแม่น้ำ บ้านตั้งอยู่บน..."), "options": [P("stilts", "เสาสูง"), P("wheels", "ล้อ"), P("boats", "เรือ"), P("clouds", "เมฆ")]},
    {"q": P("Pots made of baked clay are...", "หม้อที่ทำจากดินเผาคือ..."), "options": [P("earthenware", "เครื่องปั้นดินเผา"), P("stucco", "ปูนปั้น"), P("glass", "แก้ว"), P("plastic", "พลาสติก")]},
    {"q": P("Candle carving for Khao Phansa comes from...", "การแกะสลักเทียนเข้าพรรษามาจาก..."), "options": [P("religion", "ศาสนา"), P("sport", "กีฬา"), P("cooking", "การทำอาหาร"), P("shopping", "การซื้อของ")]},
    {"q": P("To keep temple art safe, we...", "เพื่อรักษาศิลปะในวัด เรา..."), "options": [P("keep it clean", "รักษาความสะอาด"), P("draw on walls", "ขีดเขียนผนัง"), P("take it home", "เอากลับบ้าน"), P("break it", "ทำให้แตก")]},
    {"q": P("A big painting on a temple wall is a...", "ภาพวาดใหญ่บนผนังวัดคือ..."), "options": [P("mural", "จิตรกรรมฝาผนัง"), P("map", "แผนที่"), P("basket", "ตะกร้า"), P("lantern", "โคม")]},
    {"q": P("Folk wisdom art uses...", "ศิลปะภูมิปัญญาท้องถิ่นใช้..."), "options": [P("local materials", "วัสดุในท้องถิ่น"), P("only plastic", "พลาสติกเท่านั้น"), P("only robots", "หุ่นยนต์เท่านั้น"), P("nothing", "ไม่ใช้อะไรเลย")]},
]
MATCH = [
    [P("Ancient", "เก่าแก่"), P("very, very old", "เก่ามาก ๆ")],
    [P("Folk wisdom", "ภูมิปัญญาท้องถิ่น"), P("know-how passed down", "ความรู้ที่สืบทอดกันมา")],
    [P("Lotus pattern", "ลายบัว"), P("shaped like petals", "เหมือนกลีบดอกบัว")],
    [P("Stucco", "ปูนปั้น"), P("plaster patterns", "ลวดลายปูน")],
    [P("Yi Peng", "ยี่เป็ง"), P("lanterns in the North", "โคมภาคเหนือ")],
    [P("Stilts", "เสาสูง"), P("houses near a river", "บ้านริมแม่น้ำ")],
    [P("Earthenware", "เครื่องปั้นดินเผา"), P("baked clay pots", "หม้อดินเผา")],
    [P("Preserve", "อนุรักษ์"), P("keep for the future", "เก็บไว้ให้อนาคต")],
]

unit = {
    "unit": "06",
    "title": P("Visual Arts Reflect Lives", "ทัศนศิลป์สะท้อนชีวิต"),
    "pages": "p.103 to 119",
    "build": SITE_BUILD,
    "drawTab": {"e": "✏️", "en": "Draw", "th": "วาดภาพ"},
    "studio": P("✏️ Drawing studio", "ฝึกวาดภาพ"),
    "materials": MATERIALS,
    "vocabPage": 103,
    "vocab": VOCAB,
    "slides": SLIDES,
    "guides": GUIDES,
    "activities": ACTIVITIES,
    "test": {"pages": "p.116 to 118", "questions": TEST},
    "quiz": QUIZ,
    "match": MATCH,
}

with open(os.path.join(ROOT, "content", "unit06.json"), "w", encoding="utf-8") as f:
    json.dump(unit, f, ensure_ascii=False, indent=1)
print(f"Wrote content/unit06.json: {len(SLIDES)} slides, {len(GUIDES)} draw-along guides, {len(ACTIVITIES)} activities, {len(TEST)} test questions.")
