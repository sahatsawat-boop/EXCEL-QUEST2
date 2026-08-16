# 🧙‍♂️ Excel Quest ม.5 - ศึกจอมเวทสเปรดชีต & ห้องควบคุมเจ้าของดันเจี้ยน

เว็บแอปพลิเคชันเกมการศึกษาแนว **Anime Cartoon RPG** เพื่อทบทวนและฝึกฝนการใช้สูตร **Microsoft Excel** สำหรับนักเรียนชั้นมัธยมศึกษาปีที่ 5 ครอบคลุม 6 สูตรหลัก:
- **`IF`** (การตัดสินใจทางตรรกะและเงื่อนไข)
- **`AVERAGE`** (ค่าเฉลี่ยเลขคณิต)
- **`MEDIAN`** (ค่ามัธยฐาน / ค่ากึ่งกลางข้อมูล)
- **`MODE` / `MODE.SNGL`** (ฐานนิยม / ข้อมูลที่ซ้ำบ่อยที่สุด)
- **`MAX`** (ค่าสูงสุด)
- **`MIN`** (ค่าต่ำสุด)

---

## 🌟 ฟีเจอร์เด่นสำหรับนักเรียน (Student Player Features)

1. **⚔️ เวทีต่อสู้แบบ Split Battle Stage:**
   - จอมเวทฝึกหัด (Growing Hero) มีเลเวล, EXP, หลอด HP และเกราะไวยากรณ์ (Shield of Syntax)
   - 4 บอสประจำด่าน:
     - 🟢 **Stage 1: Slimey the Data Slime** (ฝึก `MAX`, `MIN`, `AVERAGE`)
     - 🗿 **Stage 2: Balancer the Earth Golem** (ฝึก `AVERAGE`, `MEDIAN`, `MODE`)
     - ⚡ **Stage 3: Logic Knight** (ฝึก `IF`)
     - 👑 **Stage 4: Data Colossus the Ancient Archmage** (บอสใหญ่ มหาเวทสูตรผสม `IF` + สถิติ)
   - เอฟเฟกต์ Critical Hit, ตัวเลขดาเมจลอย และท่าไม้ตายร่ายเวท
2. **🛡️ เกราะไวยากรณ์ (Shield of Syntax) & 🧪 โพชั่น:**
   - เกราะช่วยดูดซับดาเมจเมื่อพิมพ์ผิด พร้อมแสดงกล่องคำใบ้จุดที่ต้องแก้ไข (เช่น ลืมเครื่องหมาย `=`, ลืมใส่เครื่องหมายคำพูดใน IF)
   - 📜 *ม้วนคัมภีร์ใบ้* และ 🧪 *ยาฟื้นฟูพลัง HP/เกราะ*
3. **📖 คัมภีร์มหาเวท (Master Spellbook):**
   - สรุปไวยากรณ์ Syntax, ธาตุเวทมนตร์ และตัวอย่างภาษาไทย
4. **🏆 หอเกียรติยศ (Hall of Fame):**
   - ตารางแสดง Top 10 นักเรียนที่ทำคะแนนได้สูงสุด พร้อมตัวกรองดูแยกตามห้อง (ม.5/1, ม.5/2...)
5. **🎖️ เกียรติบัตร Perfect 3-Star Mastery:**
   - ปลดล็อกใบประกาศนียบัตรทองคำเมื่อพิชิต 3 ดาวเต็มครบทั้ง 4 ด่าน (12/12 ดาว)

---
## 🎭 Characters

**Spreadsheet Magician** – A brave, noble wizard who commands the power of spreadsheets. Wears a robe with a subtle grid pattern and wields a staff topped with a glowing cell. Serves as the main protagonist guiding students through formula battles.

![Spreadsheet Magician](./assets/spreadsheet_magician.jpg)

*Stats (placeholder):* 
- HP: 100 / 100
- Shield: 3
- Level: 1
- EXP: 0


## 👑 ฟีเจอร์สำหรับครูผู้สอน (Dungeon Master Suite)

กดปุ่ม **"👑 เจ้าของดันเจี้ยน"** ที่มุมขวาบนของหน้าเว็บ (รหัส PIN ค่าเริ่มต้น: `1234`) เพื่อเข้าสู่ห้องควบคุม:

1. **🎛️ สลับโหมดการเล่นของห้องเรียน (Dual Modes):**
   - **โหมดผจญภัยฝึกฝน (Adventure Mode):** มีบล็อกคำสั่งช่วยพิมพ์ + คำใบ้ + เกราะไวยากรณ์
   - **โหมดสอบเก็บคะแนนจริงจัง (Strict Exam Mode):** บังคับพิมพ์สูตรสด ซ่อนบล็อกคำสั่ง ซ่อนคัมภีร์สูตร
2. **📊 รายงานวิเคราะห์จุดอ่อน (Dungeon Analytics):**
   - กราฟแท่งความแม่นยำของทั้ง 6 สูตร (`IF`, `AVERAGE`, `MEDIAN`, `MODE`, `MAX`, `MIN`)
   - สรุปข้อผิดพลาดยอดฮิตของนักเรียนทั้งห้อง (Common Pitfalls)
   - ตารางคะแนนสดรายบุคคล พร้อมสูตรที่นักเรียนแต่ละคนตอบ
3. **✏️ ห้องเสกโจทย์ (Quest Summoner):**
   - เพิ่มโจทย์ใหม่ กำหนดตารางข้อมูล ช่องเป้าหมาย (Target Cell) คำใบ้ และสูตรเฉลยได้ทันทีบนเว็บ
   - ลบหรือแก้ไขโจทย์ และมีปุ่มรีเซ็ตกลับเป็นโจทย์มาตรฐาน
4. **🔗 Google Sheets Webhook & CSV Export:**
   - เชื่อมต่อ Google Apps Script Web App บันทึกคะแนนสดเข้า Google Sheets อัตโนมัติ
   - ปุ่มดาวน์โหลดคะแนนเป็นไฟล์ CSV ภาษาไทย (UTF-8 BOM สำหรับ Excel)

---

## 🚀 วิธีเปิดใช้งานเกม

### วิธีเปิดเล่นทันที:
- ดับเบิลคลิกเปิดไฟล์ `index.html` บนเบราว์เซอร์ (Google Chrome, Microsoft Edge ฯลฯ)

### วิธีรัน Local Server:
```bash
# Python
python -m http.server 8080

# หรือ Node.js
npx serve .
```
จากนั้นเปิด `http://localhost:8080`

---

## 📋 วิธีตั้งค่า Google Sheet สำหรับคุณครู

1. เปิด [sheets.new](https://sheets.new) เพื่อสร้างชีตใหม่
2. ไปที่ **ส่วนขยาย (Extensions)** ➔ **Apps Script**
3. คัดลอกโค้ดในไฟล์ [`Code.gs`](./Code.gs) ไปวางแทนที่ แล้วกด **บันทึก (Save 💾)**
4. กด **ทำให้ใช้งานได้ (Deploy)** ➔ **การทำให้ใช้งานได้รายการใหม่ (New deployment)**
5. เลือกประเภท **เว็บแอป (Web app)** ตั้งสิทธิ์เข้าถึงเป็น **ทุกคน (Anyone)**
6. นำ **URL เว็บแอป** ที่ได้มาวางในแท็บ **Google Sheets & Webhook** ในห้องควบคุมเจ้าของดันเจี้ยน
