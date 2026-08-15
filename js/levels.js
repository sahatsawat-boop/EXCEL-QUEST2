/**
 * ฐานข้อมูลโจทย์, บอสดันเจี้ยน และระบบจัดการข้อสอบสำหรับคุณครู
 * ครอบคลุม: IF, AVERAGE, MEDIAN, MODE, MAX, MIN
 */

const DEFAULT_GAME_LEVELS = [
  {
    id: 1,
    stageNumber: 1,
    title: "Stage 1: สถิติผู้พิทักษ์ (The Stat Seeker)",
    subtitle: "ฝึกฝนการใช้สูตรสถิติพื้นฐาน: MAX, MIN, AVERAGE",
    badge: "🔰 ผู้เริ่มต้นสถิติ",
    story: "ณ โรงเรียนมัธยมแห่งข้อมูล สไลม์ข้อมูลตัวป่วน 'Slimey' กำลังทำให้ตารางคะแนนปั่นป่วน! จงใช้พลังแห่ง MAX, MIN, AVERAGE ปราบสไลม์และกอบกู้ตารางข้อมูล!",
    accentColor: "#107c41",
    icon: "🟢",
    boss: {
      name: "Slimey the Data Slime",
      title: "สไลม์ข้อมูลตัวป่วน",
      avatar: "🟢",
      maxHp: 400,
      dialogue: "กิกิ! คะแนนสูงสุดต่ำสุดของเจ้า ข้าซ่อนไว้หมดแล้ว ลองหาให้เจอสิ!",
      defeatMsg: "แย่แล้ว! พลังสถิติพื้นฐานของเจ้าแข็งแกร่งเกินไป!"
    },
    questions: [
      {
        id: "1-1",
        targetCell: "C7",
        title: "ข้อที่ 1/4: หาคะแนนสูงสุด (MAX)",
        description: "จงหา **คะแนนสอบวิชาคณิตศาสตร์ที่สูงที่สุด** ของนักเรียนทั้ง 5 คน (จากแถวที่ 2 ถึง 6)",
        hint: "ใช้ฟังก์ชัน =MAX(ช่วงข้อมูล) เช่น =MAX(C2:C6)",
        formulaType: "MAX",
        blocks: ["=", "MAX", "(", "C2:C6", ")", "MIN", "AVERAGE", "C7"],
        expectedFormulas: [
          "=MAX(C2:C6)",
          "=MAX(C2,C3,C4,C5,C6)"
        ],
        table: {
          columns: ["A", "B", "C"],
          headers: ["เลขที่ (A)", "ชื่อนักเรียน (B)", "คะแนนคณิตศาสตร์ (C)"],
          grid: [
            { row: 1, A: "รหัส", B: "ชื่อนักเรียน", C: "คะแนนสอบ" },
            { row: 2, A: "01", B: "กานต์", C: 88 },
            { row: 3, A: "02", B: "ขวัญใจ", C: 95 },
            { row: 4, A: "03", B: "ชาญชัย", C: 62 },
            { row: 5, A: "04", B: "ณิชา", C: 74 },
            { row: 6, A: "05", B: "ดนัย", C: 50 },
            { row: 7, A: "สรุป", B: "คะแนนสูงสุด:", C: "" }
          ]
        },
        targetCol: "C",
        targetRow: 7,
        explain: "สูตร =MAX(C2:C6) จะค้นหาค่าตัวเลขที่มากที่สุดในช่วง C2 ถึง C6 คำตอบคือ 95 คะแนน"
      },
      {
        id: "1-2",
        targetCell: "C8",
        title: "ข้อที่ 2/4: หาคะแนนต่ำสุด (MIN)",
        description: "จงหา **คะแนนสอบที่ต่ำที่สุด** ของนักเรียนในห้องเพื่อวางแผนจัดกิจกรรมติวเสริม",
        hint: "ใช้ฟังก์ชัน =MIN(ช่วงข้อมูล) เช่น =MIN(C2:C6)",
        formulaType: "MIN",
        blocks: ["=", "MIN", "(", "C2:C6", ")", "MAX", "MEDIAN", "C8"],
        expectedFormulas: [
          "=MIN(C2:C6)",
          "=MIN(C2,C3,C4,C5,C6)"
        ],
        table: {
          columns: ["A", "B", "C"],
          headers: ["เลขที่ (A)", "ชื่อนักเรียน (B)", "คะแนนคณิตศาสตร์ (C)"],
          grid: [
            { row: 1, A: "รหัส", B: "ชื่อนักเรียน", C: "คะแนนสอบ" },
            { row: 2, A: "01", B: "กานต์", C: 88 },
            { row: 3, A: "02", B: "ขวัญใจ", C: 95 },
            { row: 4, A: "03", B: "ชาญชัย", C: 62 },
            { row: 5, A: "04", B: "ณิชา", C: 74 },
            { row: 6, A: "05", B: "ดนัย", C: 50 },
            { row: 7, A: "สรุป", B: "คะแนนสูงสุด:", C: 95 },
            { row: 8, A: "สรุป", B: "คะแนนต่ำสุด:", C: "" }
          ]
        },
        targetCol: "C",
        targetRow: 8,
        explain: "สูตร =MIN(C2:C6) จะค้นหาค่าตัวเลขที่น้อยที่สุดในช่วง C2 ถึง C6 คำตอบคือ 50 คะแนน"
      },
      {
        id: "1-3",
        targetCell: "C9",
        title: "ข้อที่ 3/4: คำนวณคะแนนเฉลี่ย (AVERAGE)",
        description: "จงคำนวณ **คะแนนเฉลี่ย** ของนักเรียนทั้งห้องเพื่อรายงานผลการเรียน",
        hint: "ใช้ฟังก์ชัน =AVERAGE(ช่วงข้อมูล) เช่น =AVERAGE(C2:C6)",
        formulaType: "AVERAGE",
        blocks: ["=", "AVERAGE", "(", "C2:C6", ")", "SUM", "MEDIAN", "C9"],
        expectedFormulas: [
          "=AVERAGE(C2:C6)",
          "=AVERAGE(C2,C3,C4,C5,C6)"
        ],
        table: {
          columns: ["A", "B", "C"],
          headers: ["เลขที่ (A)", "ชื่อนักเรียน (B)", "คะแนนคณิตศาสตร์ (C)"],
          grid: [
            { row: 1, A: "รหัส", B: "ชื่อนักเรียน", C: "คะแนนสอบ" },
            { row: 2, A: "01", B: "กานต์", C: 88 },
            { row: 3, A: "02", B: "ขวัญใจ", C: 95 },
            { row: 4, A: "03", B: "ชาญชัย", C: 62 },
            { row: 5, A: "04", B: "ณิชา", C: 74 },
            { row: 6, A: "05", B: "ดนัย", C: 50 },
            { row: 7, A: "สรุป", B: "คะแนนสูงสุด:", C: 95 },
            { row: 8, A: "สรุป", B: "คะแนนต่ำสุด:", C: 50 },
            { row: 9, A: "สรุป", B: "คะแนนเฉลี่ย:", C: "" }
          ]
        },
        targetCol: "C",
        targetRow: 9,
        explain: "สูตร =AVERAGE(C2:C6) คำนวณ (88+95+62+74+50)/5 = 73.8 คะแนน"
      },
      {
        id: "1-4",
        targetCell: "B8",
        title: "ข้อที่ 4/4: ยอดขายเครื่องดื่มเฉลี่ย (AVERAGE)",
        description: "ชมรมสหกรณ์โรงเรียนต้องการทราบ **ยอดขายเฉลี่ยต่อวัน** ของสัปดาห์นี้ (จันทร์ - ศุกร์)",
        hint: "คำนวณค่าเฉลี่ยของช่วงยอดขาย B2:B6 โดยใช้ =AVERAGE(B2:B6)",
        formulaType: "AVERAGE",
        blocks: ["=", "AVERAGE", "(", "B2:B6", ")", "MAX", "MIN", "B8"],
        expectedFormulas: [
          "=AVERAGE(B2:B6)"
        ],
        table: {
          columns: ["A", "B"],
          headers: ["วัน (A)", "ยอดขายบาท (B)"],
          grid: [
            { row: 1, A: "วัน", B: "ยอดขาย (บาท)" },
            { row: 2, A: "จันทร์", B: 1200 },
            { row: 3, A: "อังคาร", B: 1500 },
            { row: 4, A: "พุธ", B: 900 },
            { row: 5, A: "พฤหัสบดี", B: 1800 },
            { row: 6, A: "ศุกร์", B: 2100 },
            { row: 7, A: "---", B: "---" },
            { row: 8, A: "เฉลี่ยต่อวัน", B: "" }
          ]
        },
        targetCol: "B",
        targetRow: 8,
        explain: "สูตร =AVERAGE(B2:B6) ได้ค่าเฉลี่ย 1,500 บาทต่อวัน"
      }
    ]
  },
  {
    id: 2,
    stageNumber: 2,
    title: "Stage 2: สมดุลแห่งค่ากลาง (Central Tendency Mastery)",
    subtitle: "เจาะลึก 3 ค่ากลางของข้อมูล: AVERAGE vs MEDIAN vs MODE",
    badge: "⚖️ ปรมาจารย์ค่ากลาง",
    story: "โกเลมศิลาโบราณ 'Balancer' ปรากฏตัว! เมื่อมีข้อมูลสุดโต่งดึงค่าเฉลี่ย จงใช้มัธยฐาน (MEDIAN) และฐานนิยม (MODE) เพื่อสร้างความสมดุล!",
    accentColor: "#0078d4",
    icon: "🗿",
    boss: {
      name: "Balancer the Earth Golem",
      title: "โกเลมสมดุลศิลา",
      avatar: "🗿",
      maxHp: 450,
      dialogue: "ฮ่าฮ่า! เงินเดือนสองแสนของผู้บริหารจะดึงค่าเฉลี่ยจนเจ้าสับสน!",
      defeatMsg: "อึก! เจ้าค้นพบมัธยฐานและฐานนิยมที่แท้จริงแล้วหรือ..."
    },
    questions: [
      {
        id: "2-1",
        targetCell: "B9",
        title: "ข้อที่ 1/4: หาค่ามัธยฐานเงินเดือน (MEDIAN)",
        description: "มีข้อมูลเงินเดือนพนักงาน 7 คน โดยมีผู้จัดการเงินเดือนสูงมาก จงหา **มัธยฐาน (ค่ากึ่งกลางข้อมูล)** ของเงินเดือน (B2:B8)",
        hint: "ใช้ฟังก์ชัน =MEDIAN(ช่วงข้อมูล) เช่น =MEDIAN(B2:B8)",
        formulaType: "MEDIAN",
        blocks: ["=", "MEDIAN", "(", "B2:B8", ")", "AVERAGE", "MODE", "B9"],
        expectedFormulas: [
          "=MEDIAN(B2:B8)"
        ],
        table: {
          columns: ["A", "B"],
          headers: ["ตำแหน่ง (A)", "เงินเดือนบาท (B)"],
          grid: [
            { row: 1, A: "ตำแหน่ง", B: "เงินเดือน (บาท)" },
            { row: 2, A: "ฝึกงาน", B: 12000 },
            { row: 3, A: "เจ้าหน้าที่ 1", B: 18000 },
            { row: 4, A: "เจ้าหน้าที่ 2", B: 20000 },
            { row: 5, A: "หัวหน้างาน", B: 25000 },
            { row: 6, A: "ผู้ช่วย ผจก.", B: 30000 },
            { row: 7, A: "ผจก. แผนก", B: 45000 },
            { row: 8, A: "กรรมการผู้จัดการ", B: 200000 },
            { row: 9, A: "มัธยฐาน (MEDIAN):", B: "" }
          ]
        },
        targetCol: "B",
        targetRow: 9,
        explain: "สูตร =MEDIAN(B2:B8) ได้คำตอบคือ 25,000 บาท ไม่ถูกบิดเบือนด้วยเงินเดือนของผู้บริหาร"
      },
      {
        id: "2-2",
        targetCell: "B8",
        title: "ข้อที่ 2/4: หาไซส์เสื้อยอดฮิตด้วยฐานนิยม (MODE)",
        description: "ชมรมสั่งเสื้อกีฬาสี มีขนาดรอบอกเสื้อ (นิ้ว) ของสมาชิก จงหา **ไซส์ที่มีคนสั่งซ้ำกันมากที่สุด (ฐานนิยม)**",
        hint: "ใช้ฟังก์ชัน =MODE(B2:B7) หรือ =MODE.SNGL(B2:B7)",
        formulaType: "MODE",
        blocks: ["=", "MODE", "MODE.SNGL", "(", "B2:B7", ")", "MEDIAN", "B8"],
        expectedFormulas: [
          "=MODE(B2:B7)",
          "=MODE.SNGL(B2:B7)"
        ],
        table: {
          columns: ["A", "B"],
          headers: ["คนที่ (A)", "รอบอกนิ้ว (B)"],
          grid: [
            { row: 1, A: "คนที่", B: "รอบอกเสื้อ (นิ้ว)" },
            { row: 2, A: "01", B: 38 },
            { row: 3, A: "02", B: 40 },
            { row: 4, A: "03", B: 42 },
            { row: 5, A: "04", B: 40 },
            { row: 6, A: "05", B: 44 },
            { row: 7, A: "06", B: 40 },
            { row: 8, A: "ฐานนิยม (MODE):", B: "" }
          ]
        },
        targetCol: "B",
        targetRow: 8,
        explain: "สูตร =MODE(B2:B7) หรือ =MODE.SNGL(B2:B7) หาค่าที่พบบ่อยสุดคือ 40 นิ้ว"
      },
      {
        id: "2-3",
        targetCell: "C8",
        title: "ข้อที่ 3/4: มัธยฐานของข้อมูลจำนวนคู่ (MEDIAN)",
        description: "คำนวณ **มัธยฐาน** ของคะแนนสอบย่อย 6 ครั้ง (C2:C7) เมื่อข้อมูลเป็นจำนวนคู่",
        hint: "ใช้ =MEDIAN(C2:C7) สูตรจะเฉลี่ยค่า 2 ตัวตรงกลางให้อัตโนมัติ",
        formulaType: "MEDIAN",
        blocks: ["=", "MEDIAN", "(", "C2:C7", ")", "AVERAGE", "MAX", "C8"],
        expectedFormulas: [
          "=MEDIAN(C2:C7)"
        ],
        table: {
          columns: ["A", "B", "C"],
          headers: ["ครั้งที่ (A)", "หัวข้อ (B)", "คะแนน (C)"],
          grid: [
            { row: 1, A: "ครั้งที่", B: "หัวข้อ", C: "คะแนนสอบ" },
            { row: 2, A: "1", B: "บทนำ", C: 15 },
            { row: 3, A: "2", B: "ตัวแปร", C: 18 },
            { row: 4, A: "3", B: "สูตร", C: 20 },
            { row: 5, A: "4", B: "ฟังก์ชัน", C: 12 },
            { row: 6, A: "5", B: "กราฟ", C: 14 },
            { row: 7, A: "6", B: "การสรุป", C: 16 },
            { row: 8, A: "สรุป", B: "มัธยฐานคะแนน:", C: "" }
          ]
        },
        targetCol: "C",
        targetRow: 8,
        explain: "ข้อมูลเรียง: 12, 14, 15, 16, 18, 20 ค่ากึ่งกลางคือ (15+16)/2 = 15.5"
      },
      {
        id: "2-4",
        targetCell: "B9",
        title: "ข้อที่ 4/4: หาคะแนนดาวรีวิวที่ได้บ่อยสุด (MODE)",
        description: "ร้านสหกรณ์สำรวจความพึงพอใจ (1 ถึง 5 ดาว) จงหาว่า **คะแนนดาวที่ลูกค้าโหวตให้มากที่สุด** คือกี่ดาว",
        hint: "ใช้ฟังก์ชัน =MODE(B2:B8) หรือ =MODE.SNGL(B2:B8)",
        formulaType: "MODE",
        blocks: ["=", "MODE", "(", "B2:B8", ")", "MODE.SNGL", "AVERAGE", "B9"],
        expectedFormulas: [
          "=MODE(B2:B8)",
          "=MODE.SNGL(B2:B8)"
        ],
        table: {
          columns: ["A", "B"],
          headers: ["ผู้ตอบ (A)", "ดาวประเมิน (B)"],
          grid: [
            { row: 1, A: "ผู้ตอบ", B: "ดาวประเมิน (1-5)" },
            { row: 2, A: "คนที่ 1", B: 5 },
            { row: 3, A: "คนที่ 2", B: 4 },
            { row: 4, A: "คนที่ 3", B: 5 },
            { row: 5, A: "คนที่ 4", B: 3 },
            { row: 6, A: "คนที่ 5", B: 5 },
            { row: 7, A: "คนที่ 6", B: 4 },
            { row: 8, A: "คนที่ 7", B: 5 },
            { row: 9, A: "ดาวที่ได้บ่อยสุด:", B: "" }
          ]
        },
        targetCol: "B",
        targetRow: 9,
        explain: "สูตร =MODE(B2:B8) ได้คำตอบคือ 5 ดาว (มีผู้โหวตให้ 5 ดาวถึง 4 คน)"
      }
    ]
  },
  {
    id: 3,
    stageNumber: 3,
    title: "Stage 3: ผู้พิพากษาเงื่อนไข (Logical Guardian - IF)",
    subtitle: "ฝึกฝนการตัดสินใจอัตโนมัติด้วยฟังก์ชัน =IF(เงื่อนไข, ถ้าจริง, ถ้าเท็จ)",
    badge: "⚡ ผู้พิทักษ์ตรรกะ",
    story: "อัศวินแห่งตรรกะ 'Logic Knight' ท้าทายให้เจ้าใช้ดาบแห่งเงื่อนไข IF ในการตัดสิน ผ่าน/ตก, ตัดสินโบนัส และตรวจสอบความปลอดภัย!",
    accentColor: "#d83b01",
    icon: "⚡",
    boss: {
      name: "Logic Knight the Byte Paladin",
      title: "อัศวินตรรกะแห่งไบต์",
      avatar: "⚡",
      maxHp: 500,
      dialogue: "จงพิสูจน์ตรรกะของเจ้า! หากเงื่อนไขผิดพลาด ดาบแห่งความจริงจะลงทัณฑ์!",
      defeatMsg: "ยอดเยี่ยม... ตรรกะ IF ของเจ้านั้นเฉียบคมไร้ที่ติ!"
    },
    questions: [
      {
        id: "3-1",
        targetCell: "C2",
        title: "ข้อที่ 1/4: ตัดสินผลสอบ ผ่าน / ตก (IF)",
        description: "เขียนสูตรในช่อง C2 เพื่อตรวจสอบคะแนนสอบของ 'กานต์' ในเซลล์ B2 ถ้าคะแนน **ตั้งแต่ 50 ขึ้นไป (>=50)** ให้แสดง \"ผ่าน\" ถ้าไม่ถึงให้แสดง \"ตก\"",
        hint: "=IF(B2>=50, \"ผ่าน\", \"ตก\") ข้อความต้องใส่เครื่องหมายฟันหนูเสมอ",
        formulaType: "IF",
        blocks: ["=", "IF", "(", "B2>=50", ",", "\"ผ่าน\"", "\"ตก\"", ")", "B2>50"],
        expectedFormulas: [
          "=IF(B2>=50,\"ผ่าน\",\"ตก\")",
          "=IF(B2>=50, \"ผ่าน\", \"ตก\")"
        ],
        table: {
          columns: ["A", "B", "C"],
          headers: ["ชื่อ (A)", "คะแนนสอบ (B)", "ผลการประเมิน (C)"],
          grid: [
            { row: 1, A: "ชื่อ", B: "คะแนนสอบ", C: "ผลการประเมิน" },
            { row: 2, A: "กานต์", B: 75, C: "" },
            { row: 3, A: "ขวัญใจ", B: 42, C: "ตก" },
            { row: 4, A: "ชาญชัย", B: 50, C: "ผ่าน" }
          ]
        },
        targetCol: "C",
        targetRow: 2,
        explain: "สูตร =IF(B2>=50, \"ผ่าน\", \"ตก\") เนื่องจาก 75 >= 50 จึงได้ผลลัพธ์เป็น \"ผ่าน\""
      },
      {
        id: "3-2",
        targetCell: "C2",
        title: "ข้อที่ 2/4: คำนวณส่วนลดร้านค้า (IF ตัวเลข)",
        description: "ในช่อง C2 ตรวจสอบยอดซื้อของลูกค้าในเซลล์ B2 ถ้ายอดซื้อ **มากกว่า 500 บาท (>500)** ให้ส่วนลด **50** บาท ถ้าน้อยกว่าหรือเท่ากับให้ **0** บาท",
        hint: "=IF(B2>500, 50, 0) ตัวเลขไม่ต้องใส่เครื่องหมายฟันหนู",
        formulaType: "IF",
        blocks: ["=", "IF", "(", "B2>500", ",", "50", "0", ")", "B2>=500"],
        expectedFormulas: [
          "=IF(B2>500,50,0)",
          "=IF(B2>500, 50, 0)"
        ],
        table: {
          columns: ["A", "B", "C"],
          headers: ["ลูกค้า (A)", "ยอดซื้อบาท (B)", "ส่วนลดบาท (C)"],
          grid: [
            { row: 1, A: "ลูกค้า", B: "ยอดซื้อ (บาท)", C: "ส่วนลด (บาท)" },
            { row: 2, A: "สมชาย", B: 650, C: "" },
            { row: 3, A: "สมหญิง", B: 300, C: 0 },
            { row: 4, A: "สมศักดิ์", B: 500, C: 0 }
          ]
        },
        targetCol: "C",
        targetRow: 2,
        explain: "สูตร =IF(B2>500, 50, 0) ยอดซื้อ 650 มากกว่า 500 จริง จึงได้ส่วนลด 50 บาท"
      },
      {
        id: "3-3",
        targetCell: "D2",
        title: "ข้อที่ 3/4: ตรวจสอบสต็อกสินค้า (IF)",
        description: "ในช่อง D2 ตรวจสอบจำนวนคงเหลือในเซลล์ C2 ถ้าน้อยกว่าหรือเท่ากับ 5 ชิ้น (<=5) ให้ขึ้นเตือน \"สั่งเพิ่ม\" หากมากกว่านั้นให้แสดง \"ปกติ\"",
        hint: "=IF(C2<=5, \"สั่งเพิ่ม\", \"ปกติ\")",
        formulaType: "IF",
        blocks: ["=", "IF", "(", "C2<=5", ",", "\"สั่งเพิ่ม\"", "\"ปกติ\"", ")", "C2<5"],
        expectedFormulas: [
          "=IF(C2<=5,\"สั่งเพิ่ม\",\"ปกติ\")",
          "=IF(C2<=5, \"สั่งเพิ่ม\", \"ปกติ\")"
        ],
        table: {
          columns: ["A", "B", "C", "D"],
          headers: ["รหัสสินค้า (A)", "ชื่อสินค้า (B)", "คงเหลือ (C)", "สถานะ (D)"],
          grid: [
            { row: 1, A: "รหัส", B: "สินค้า", C: "คงเหลือ", D: "สถานะ" },
            { row: 2, A: "P01", B: "สมุดบันทึก", C: 3, D: "" },
            { row: 3, A: "P02", B: "ปากกาน้ำเงิน", C: 25, D: "ปกติ" },
            { row: 4, A: "P03", B: "ไม้บรรทัด", C: 5, D: "สั่งเพิ่ม" }
          ]
        },
        targetCol: "D",
        targetRow: 2,
        explain: "เนื่องจาก C2 คือ 3 ซึ่ง <= 5 จึงได้ผลลัพธ์เป็น \"สั่งเพิ่ม\""
      },
      {
        id: "3-4",
        targetCell: "C2",
        title: "ข้อที่ 4/4: ตรวจสอบโบนัสส่งงานตรงเวลา (IF)",
        description: "ในช่อง C2 ถ้าเวลาส่งงานใน B2 ภายในวันที่ 10 (<=10) ให้คะแนนพิเศษ **5** คะแนน ถ้าส่งช้ากว่านั้นให้ **0** คะแนน",
        hint: "=IF(B2<=10, 5, 0)",
        formulaType: "IF",
        blocks: ["=", "IF", "(", "B2<=10", ",", "5", "0", ")", "B2<10"],
        expectedFormulas: [
          "=IF(B2<=10,5,0)",
          "=IF(B2<=10, 5, 0)"
        ],
        table: {
          columns: ["A", "B", "C"],
          headers: ["นักเรียน (A)", "วันที่ส่งงาน (B)", "คะแนนพิเศษ (C)"],
          grid: [
            { row: 1, A: "ชื่อนักเรียน", B: "วันที่ส่งงาน", C: "คะแนนพิเศษ" },
            { row: 2, A: "กวิน", B: 8, C: "" },
            { row: 3, A: "พิมพ์", B: 12, C: 0 },
            { row: 4, A: "รัตน์", B: 10, C: 5 }
          ]
        },
        targetCol: "C",
        targetRow: 2,
        explain: "กวินส่งวันที่ 8 ซึ่ง <= 10 จึงได้รับคะแนนพิเศษ 5 คะแนน"
      }
    ]
  },
  {
    id: 4,
    stageNumber: 4,
    title: "Stage 4: มหาเวทสูตรผสม (Ultimate Combo & Boss)",
    subtitle: "รวมพลังวิชาการซ้อนสูตร: IF ผสานกับ AVERAGE, MAX, MIN",
    badge: "👑 จอมเวท Excel ม.5",
    story: "บอสใหญ่ 'Data Colossus' ปรากฏตัว! บอสจะท้าทายด้วยโจทย์ระดับแอดวานซ์ที่ต้องรวมพลังฟังก์ชันเงื่อนไข IF ซ้อนกับฟังก์ชันสถิติเพื่อพิชิตภารกิจระดับเกียรตินิยม!",
    accentColor: "#80397b",
    icon: "👑",
    boss: {
      name: "Data Colossus the Ancient Archmage",
      title: "จอมมารมหาเวทคอลอสซัส",
      avatar: "👑",
      maxHp: 600,
      dialogue: "ข้าคือผู้ปกครองข้อมูลทั้งปวง! จงแสดงพลังสูตรผสม IF ซ้อน AVERAGE และ MAX ออกมา!",
      defeatMsg: "เป็นไปไม่ได้! เจ้าพิชิตมหาเวทสูตรผสม และคู่ควรกับตำแหน่ง Excel Master ม.5!"
    },
    questions: [
      {
        id: "4-1",
        targetCell: "E2",
        title: "ข้อที่ 1/4: ประเมินเกียรตินิยมจากคะแนนเฉลี่ย (IF + AVERAGE)",
        description: "ในช่อง E2 จงตรวจสอบว่า **คะแนนเฉลี่ย 3 วิชา (B2:D2)** ของ 'กานต์' ตั้งแต่ 80 ขึ้นไปหรือไม่ (>=80) ถ้าถึงให้แสดง \"เกียรตินิยม\" ถ้าไม่ถึงให้แสดง \"ทั่วไป\"",
        hint: "=IF(AVERAGE(B2:D2)>=80, \"เกียรตินิยม\", \"ทั่วไป\")",
        formulaType: "NESTED_IF_AVG",
        blocks: ["=", "IF", "(", "AVERAGE", "(", "B2:D2", ")", ">=80", ",", "\"เกียรตินิยม\"", "\"ทั่วไป\"", ")"],
        expectedFormulas: [
          "=IF(AVERAGE(B2:D2)>=80,\"เกียรตินิยม\",\"ทั่วไป\")",
          "=IF(AVERAGE(B2:D2)>=80, \"เกียรตินิยม\", \"ทั่วไป\")"
        ],
        table: {
          columns: ["A", "B", "C", "D", "E"],
          headers: ["ชื่อ (A)", "คณิต (B)", "วิทย์ (C)", "อังกฤษ (D)", "ผลการเรียน (E)"],
          grid: [
            { row: 1, A: "ชื่อ", B: "คณิต", C: "วิทย์", D: "อังกฤษ", E: "ผลการเรียน" },
            { row: 2, A: "กานต์", B: 85, C: 90, D: 80, E: "" },
            { row: 3, A: "ขวัญใจ", B: 70, C: 75, D: 65, E: "ทั่วไป" }
          ]
        },
        targetCol: "E",
        targetRow: 2,
        explain: "คะแนนเฉลี่ยของกานต์ = 85 ซึ่ง >= 80 ผลลัพธ์จึงเป็น \"เกียรตินิยม\""
      },
      {
        id: "4-2",
        targetCell: "C2",
        title: "ข้อที่ 2/4: ค้นหาผู้ทำคะแนนสูงสุดของห้อง (IF + MAX)",
        description: "ในช่อง C2 ตรวจสอบว่าคะแนนของ 'กานต์' ในเซลล์ B2 เท่ากับ **คะแนนสูงสุดของทั้งห้อง (MAX(B$2:B$5))** หรือไม่ ถ้าใช่ให้แสดง \"TOP\" ถ้าไม่ใช่ให้แสดง \"-\"",
        hint: "=IF(B2=MAX(B2:B5), \"TOP\", \"-\")",
        formulaType: "NESTED_IF_MAX",
        blocks: ["=", "IF", "(", "B2=MAX(B2:B5)", ",", "\"TOP\"", "\"-\"", ")", "B2>=MAX(B2:B5)"],
        expectedFormulas: [
          "=IF(B2=MAX(B2:B5),\"TOP\",\"-\")",
          "=IF(B2=MAX(B2:B5), \"TOP\", \"-\")",
          "=IF(B2=MAX(B$2:B$5),\"TOP\",\"-\")",
          "=IF(B2=MAX(B$2:B$5), \"TOP\", \"-\")"
        ],
        table: {
          columns: ["A", "B", "C"],
          headers: ["ชื่อ (A)", "คะแนน (B)", "สถานะรางวัล (C)"],
          grid: [
            { row: 1, A: "ชื่อ", B: "คะแนนสอบ", C: "สถานะรางวัล" },
            { row: 2, A: "กานต์", B: 98, C: "" },
            { row: 3, A: "ขวัญใจ", B: 85, C: "-" },
            { row: 4, A: "ชาญชัย", B: 92, C: "-" },
            { row: 5, A: "ณิชา", B: 70, C: "-" }
          ]
        },
        targetCol: "C",
        targetRow: 2,
        explain: "คะแนนสูงสุดคือ 98 ตรงกับคะแนนของกานต์ จึงได้ตำแหน่ง \"TOP\""
      },
      {
        id: "4-3",
        targetCell: "E2",
        title: "ข้อที่ 3/4: เตือนสอบซ่อมจากคะแนนวิชาที่ต่ำที่สุด (IF + MIN)",
        description: "ในช่อง E2 ตรวจสอบคะแนนสอบ 3 วิชาของ 'กานต์' (B2:D2) หาก **คะแนนต่ำที่สุด (MIN)** น้อยกว่า 50 (<50) ให้แสดง \"ต้องสอบซ่อม\" หากผ่านทุกวิชาให้แสดง \"ผ่านทั้งหมด\"",
        hint: "=IF(MIN(B2:D2)<50, \"ต้องสอบซ่อม\", \"ผ่านทั้งหมด\")",
        formulaType: "NESTED_IF_MIN",
        blocks: ["=", "IF", "(", "MIN", "(", "B2:D2", ")", "<50", ",", "\"ต้องสอบซ่อม\"", "\"ผ่านทั้งหมด\"", ")"],
        expectedFormulas: [
          "=IF(MIN(B2:D2)<50,\"ต้องสอบซ่อม\",\"ผ่านทั้งหมด\")",
          "=IF(MIN(B2:D2)<50, \"ต้องสอบซ่อม\", \"ผ่านทั้งหมด\")"
        ],
        table: {
          columns: ["A", "B", "C", "D", "E"],
          headers: ["ชื่อ (A)", "คณิต (B)", "วิทย์ (C)", "คอมฯ (D)", "ผลตรวจ (E)"],
          grid: [
            { row: 1, A: "ชื่อ", B: "คณิต", C: "วิทย์", D: "คอมฯ", E: "ผลตรวจ" },
            { row: 2, A: "กานต์", B: 75, C: 45, D: 80, E: "" },
            { row: 3, A: "ขวัญใจ", B: 60, C: 70, D: 65, E: "ผ่านทั้งหมด" }
          ]
        },
        targetCol: "E",
        targetRow: 2,
        explain: "คะแนนต่ำสุดคือวิทยาศาสตร์ได้ 45 ซึ่ง < 50 จึงแสดงข้อความ \"ต้องสอบซ่อม\""
      },
      {
        id: "4-4",
        targetCell: "D2",
        title: "ข้อที่ 4/4: พิชิตบอสใหญ่! คำนวณเงินทุนการศึกษา (IF + AVERAGE)",
        description: "ในช่อง D2 ตรวจสอบคะแนนเฉลี่ย 2 ภาคเรียน (B2:C2) ของนักเรียน ถ้าได้คะแนนเฉลี่ย **มากกว่าหรือเท่ากับ 85 (>=85)** ให้มอบทุน **5000** บาท นอกนั้นมอบ **2000** บาท",
        hint: "=IF(AVERAGE(B2:C2)>=85, 5000, 2000)",
        formulaType: "NESTED_IF_AVG",
        blocks: ["=", "IF", "(", "AVERAGE", "(", "B2:C2", ")", ">=85", ",", "5000", "2000", ")"],
        expectedFormulas: [
          "=IF(AVERAGE(B2:C2)>=85,5000,2000)",
          "=IF(AVERAGE(B2:C2)>=85, 5000, 2000)"
        ],
        table: {
          columns: ["A", "B", "C", "D"],
          headers: ["ชื่อ (A)", "เทอม 1 (B)", "เทอม 2 (C)", "เงินทุนบาท (D)"],
          grid: [
            { row: 1, A: "ชื่อนักเรียน", B: "เทอม 1", C: "เทอม 2", D: "ทุนการศึกษา" },
            { row: 2, A: "อภิสิทธิ์", B: 90, C: 88, D: "" },
            { row: 3, A: "วรัญญา", B: 80, C: 82, D: 2000 }
          ]
        },
        targetCol: "D",
        targetRow: 2,
        explain: "คะแนนเฉลี่ยของอภิสิทธิ์ = 89 ซึ่ง >= 85 จึงได้รับทุนการศึกษา 5,000 บาท!"
      }
    ]
  }
];

const LevelManager = {
  STORAGE_KEY_CUSTOM_QUESTIONS: 'excel_game_custom_questions',
  STORAGE_KEY_PIN: 'excel_game_master_pin',
  STORAGE_KEY_DUNGEON_MODE: 'excel_game_dungeon_mode', // 'adventure' | 'exam'

  getMasterPin() {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(this.STORAGE_KEY_PIN) || '1234';
    }
    return '1234';
  },

  setMasterPin(newPin) {
    if (newPin && newPin.trim() && typeof localStorage !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY_PIN, newPin.trim());
      return true;
    }
    return false;
  },

  getDungeonMode() {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(this.STORAGE_KEY_DUNGEON_MODE) || 'adventure';
    }
    return 'adventure';
  },

  setDungeonMode(mode) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY_DUNGEON_MODE, mode);
    }
  },

  /**
   * ดึงระดับด่านทั้งหมด โดยรวมโจทย์ที่ครูเพิ่ม/แก้ไขเข้าไปด้วย
   */
  getLevels() {
    try {
      if (typeof localStorage !== 'undefined') {
        const customData = localStorage.getItem(this.STORAGE_KEY_CUSTOM_QUESTIONS);
        if (customData) {
          return JSON.parse(customData);
        }
      }
    } catch (e) {
      console.warn('Error reading custom questions:', e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_GAME_LEVELS));
  },

  /**
   * บันทึกโจทย์ที่แก้ไข/สร้างใหม่
   */
  saveLevels(levels) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY_CUSTOM_QUESTIONS, JSON.stringify(levels));
    }
  },

  /**
   * เพิ่มโจทย์ใหม่ในด่านที่กำหนด
   */
  addCustomQuestion(stageId, newQuestion) {
    const levels = this.getLevels();
    const stage = levels.find(l => l.id === parseInt(stageId, 10));
    if (stage) {
      if (!newQuestion.id) newQuestion.id = `${stage.id}-${stage.questions.length + 1}`;
      stage.questions.push(newQuestion);
      this.saveLevels(levels);
      return true;
    }
    return false;
  },

  /**
   * แก้ไขโจทย์เดิม
   */
  updateQuestion(stageId, questionId, updatedData) {
    const levels = this.getLevels();
    const stage = levels.find(l => l.id === parseInt(stageId, 10));
    if (stage) {
      const qIndex = stage.questions.findIndex(q => String(q.id) === String(questionId));
      if (qIndex !== -1) {
        stage.questions[qIndex] = {
          ...stage.questions[qIndex],
          ...updatedData
        };
        this.saveLevels(levels);
        return true;
      }
    }
    return false;
  },

  /**
   * ดึงข้อมูลโจทย์ตาม Stage และ ID
   */
  getQuestionById(stageId, questionId) {
    const levels = this.getLevels();
    const stage = levels.find(l => l.id === parseInt(stageId, 10));
    if (stage) {
      return stage.questions.find(q => String(q.id) === String(questionId)) || null;
    }
    return null;
  },

  /**
   * ลบโจทย์
   */
  deleteQuestion(stageId, questionId) {
    const levels = this.getLevels();
    const stage = levels.find(l => l.id === parseInt(stageId, 10));
    if (stage) {
      stage.questions = stage.questions.filter(q => q.id !== questionId);
      this.saveLevels(levels);
      return true;
    }
    return false;
  },

  /**
   * ข้อมูลครูผู้สอนบนเกียรติบัตร
   */
  STORAGE_KEY_TEACHER_NAME: 'excel_game_teacher_name',
  
  getTeacherName() {
    return localStorage.getItem(this.STORAGE_KEY_TEACHER_NAME) || 'ครูผู้สอนวิชาเทคโนโลยี (วิทยาการคำนวณ)';
  },

  setTeacherName(name) {
    if (!name || !name.trim()) return;
    localStorage.setItem(this.STORAGE_KEY_TEACHER_NAME, name.trim());
  },

  /**
   * รีเซ็ตกลับเป็นโจทย์มาตรฐาน
   */
  resetToDefaults() {
    localStorage.removeItem(this.STORAGE_KEY_CUSTOM_QUESTIONS);
    return JSON.parse(JSON.stringify(DEFAULT_GAME_LEVELS));
  }
};

// ชุดคำถามสำหรับโหมดจับเวลา (Time Attack Pool)
const TIME_ATTACK_POOL = [
  {
    question: "จงหา **คะแนนสูงสุด** จากช่วงเซลล์ B2:B10",
    expected: ["=MAX(B2:B10)"],
    hint: "ใช้ฟังก์ชัน =MAX(...)",
    blocks: ["=", "MAX", "(", "B2:B10", ")", "MIN", "AVERAGE"]
  },
  {
    question: "จงหา **คะแนนต่ำสุด** จากช่วงเซลล์ C2:C8",
    expected: ["=MIN(C2:C8)"],
    hint: "ใช้ฟังก์ชัน =MIN(...)",
    blocks: ["=", "MIN", "(", "C2:C8", ")", "MAX", "MEDIAN"]
  },
  {
    question: "จงคำนวณ **ค่าเฉลี่ย** ของยอดขายช่วง B2:B7",
    expected: ["=AVERAGE(B2:B7)"],
    hint: "ใช้ฟังก์ชัน =AVERAGE(...)",
    blocks: ["=", "AVERAGE", "(", "B2:B7", ")", "SUM", "MEDIAN"]
  },
  {
    question: "จงหา **มัธยฐาน** ของเงินเดือนช่วง D2:D12",
    expected: ["=MEDIAN(D2:D12)"],
    hint: "ใช้ฟังก์ชัน =MEDIAN(...)",
    blocks: ["=", "MEDIAN", "(", "D2:D12", ")", "MODE", "AVERAGE"]
  },
  {
    question: "จงหา **ฐานนิยม (ค่าที่ซ้ำมากที่สุด)** จากช่วง B2:B15",
    expected: ["=MODE(B2:B15)", "=MODE.SNGL(B2:B15)"],
    hint: "ใช้ฟังก์ชัน =MODE(...) หรือ =MODE.SNGL(...)",
    blocks: ["=", "MODE", "(", "B2:B15", ")", "MODE.SNGL", "MEDIAN"]
  },
  {
    question: "เขียนสูตร IF: ถ้า B2 มากกว่าหรือเท่ากับ 50 ให้แสดง \"ผ่าน\" นอกนั้น \"ตก\"",
    expected: ["=IF(B2>=50,\"ผ่าน\",\"ตก\")", "=IF(B2>=50, \"ผ่าน\", \"ตก\")"],
    hint: "ใช้ =IF(B2>=50, \"ผ่าน\", \"ตก\")",
    blocks: ["=", "IF", "(", "B2>=50", ",", "\"ผ่าน\"", "\"ตก\"", ")"]
  },
  {
    question: "เขียนสูตร IF: ถ้า C2 มากกว่า 1000 ให้โบนัส 100 ถ้าไม่ถึงให้ 0",
    expected: ["=IF(C2>1000,100,0)", "=IF(C2>1000, 100, 0)"],
    hint: "ใช้ =IF(C2>1000, 100, 0)",
    blocks: ["=", "IF", "(", "C2>1000", ",", "100", "0", ")"]
  },
  {
    question: "เขียนสูตรซ้อน: ถ้าค่าเฉลี่ย AVERAGE(B2:D2) >= 80 ให้ได้ \"A\" นอกนั้น \"B\"",
    expected: ["=IF(AVERAGE(B2:D2)>=80,\"A\",\"B\")", "=IF(AVERAGE(B2:D2)>=80, \"A\", \"B\")"],
    hint: "ใช้ =IF(AVERAGE(B2:D2)>=80, \"A\", \"B\")",
    blocks: ["=", "IF", "(", "AVERAGE(B2:D2)>=80", ",", "\"A\"", "\"B\"", ")"]
  }
];

// คู่มือและสรุปสูตรฉบับย่อ (Cheat Sheet Data)
const FORMULA_CHEAT_SHEET = [
  {
    name: "AVERAGE",
    element: "🌪️ วายุสถิติ",
    syntax: "=AVERAGE(ช่วงข้อมูล)",
    description: "หา **ค่าเฉลี่ยเลขคณิต** ของข้อมูลทั้งหมดในช่วงที่กำหนด (ผลรวมทั้งหมด / จำนวนข้อมูล)",
    example: "=AVERAGE(B2:B10)",
    tip: "เซลล์ที่เป็นข้อความหรือช่องว่างจะไม่ถูกนำมานับเป็นตัวหาร"
  },
  {
    name: "MEDIAN",
    element: "🗿 สมดุลศิลา",
    syntax: "=MEDIAN(ช่วงข้อมูล)",
    description: "หา **ค่ามัธยฐาน** (ค่าที่อยู่ตำแหน่งตรงกลางเมื่อเรียงลำดับข้อมูลจากน้อยไปมาก)",
    example: "=MEDIAN(C2:C15)",
    tip: "เหมาะมากสำหรับการวิเคราะห์เงินเดือนหรือราคาสินค้าที่มีค่าสุดโต่ง (Outlier)"
  },
  {
    name: "MODE / MODE.SNGL",
    element: "⚡ สายฟ้าสถิติ",
    syntax: "=MODE(ช่วงข้อมูล) หรือ =MODE.SNGL(ช่วงข้อมูล)",
    description: "หา **ฐานนิยม** (ค่าที่ปรากฏซ้ำกันบ่อยที่สุดในชุดข้อมูล)",
    example: "=MODE(B2:B20)",
    tip: "เหมาะสำหรับการหาไซส์เสื้อที่คนสั่งเยอะสุด หรือคะแนนโหวตยอดนิยม"
  },
  {
    name: "MAX",
    element: "🔥 เพลิงผลาญสูงสุด",
    syntax: "=MAX(ช่วงข้อมูล)",
    description: "หา **ค่าที่มากที่สุด** หรือคะแนนสูงสุดในชุดข้อมูล",
    example: "=MAX(D2:D50)",
    tip: "ใช้หาคะแนน Top หรือยอดขายสูงสุดประจำเดือน"
  },
  {
    name: "MIN",
    element: "❄️ น้ำแข็งเยือกแข็งต่ำสุด",
    syntax: "=MIN(ช่วงข้อมูล)",
    description: "หา **ค่าที่น้อยที่สุด** หรือคะแนนต่ำสุดในชุดข้อมูล",
    example: "=MIN(D2:D50)",
    tip: "ใช้หาค่าต้นทุนต่ำสุด หรือเวลาที่ทำได้เร็วที่สุดในการแข่งวิ่ง"
  },
  {
    name: "IF",
    element: "✨ คำพิพากษาศักดิ์สิทธิ์",
    syntax: "=IF(เงื่อนไข, ค่าเมื่อจริง, [ค่าเมื่อเท็จ])",
    description: "ตรวจสอบ **เงื่อนไขทางตรรกะ** ถ้าเงื่อนไขเป็นจริงจะคืนค่าส่วนที่ 2 ถ้าเป็นเท็จจะคืนค่าส่วนที่ 3",
    example: '=IF(B2>=50, "ผ่าน", "ตก")',
    tip: "ถ้าส่งค่ากลับเป็นข้อความ ต้องครอบด้วยเครื่องหมายคำพูดคู่ \"...\" เสมอ"
  }
];

if (typeof window !== 'undefined') {
  window.DEFAULT_GAME_LEVELS = DEFAULT_GAME_LEVELS;
  window.LevelManager = LevelManager;
  window.GAME_LEVELS = LevelManager.getLevels();
  window.TIME_ATTACK_POOL = TIME_ATTACK_POOL;
  window.FORMULA_CHEAT_SHEET = FORMULA_CHEAT_SHEET;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    DEFAULT_GAME_LEVELS,
    LevelManager,
    TIME_ATTACK_POOL,
    FORMULA_CHEAT_SHEET
  };
}
