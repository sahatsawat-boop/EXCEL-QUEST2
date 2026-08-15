/**
 * ====================================================================
 * Google Apps Script สำหรับเกมเว็บทบทวนสูตร Excel ม.5
 * ====================================================================
 * วิธีการใช้งานสำหรับคุณครู:
 * 1. ไปที่ Google Drive -> สร้าง Google Sheet ใหม่ (หรือพิมพ์ sheets.new ในเบราว์เซอร์)
 * 2. ไปที่เมนู "ส่วนขยาย" (Extensions) -> "Apps Script"
 * 3. ลบโค้ดเดิมทั้งหมดในไฟล์ Code.gs แล้วคัดลอกโค้ดทั้งหมดในไฟล์นี้ไปวางแทน
 * 4. กดปุ่ม "บันทึก" (รูปแผ่นดิสก์ 💾)
 * 5. กดปุ่มสีน้ำเงิน "การทำให้ใช้งานได้" (Deploy) -> "การทำให้ใช้งานได้รายการใหม่" (New deployment)
 * 6. เลือกประเภทเป็น "เว็บแอป" (Web app)
 *    - คำอธิบาย: ระบบบันทึกคะแนนเกม Excel ม.5
 *    - ดำเนินการในฐานะ (Execute as): ฉัน (อีเมลของคุณครู)
 *    - ผู้ที่มีสิทธิ์เข้าถึง (Who has access): ทุกคน (Anyone)  <-- *สำคัญมาก!*
 * 7. กดปุ่ม "ทำให้ใช้งานได้" (Deploy) -> ให้สิทธิ์การเข้าถึง (Authorize Access)
 * 8. คัดลอก "URL เว็บแอป" (Web App URL) ที่ได้ ไปวางในช่อง "ตั้งค่า Google Sheet" บนหน้าเว็บเกม
 * ====================================================================
 */

function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // 1. อ่านการตั้งค่าระบบ (System Settings)
    var settings = getOrCreateSettingsSheet(ss);
    
    // 2. อ่านประวัติคะแนนนักเรียน (Score Logs)
    var scoreSheet = getOrCreateScoreSheet(ss);
    var lastRow = scoreSheet.getLastRow();
    var records = [];
    
    if (lastRow > 1) {
      var numRows = lastRow - 1;
      var data = scoreSheet.getRange(2, 1, numRows, 11).getValues();
      for (var i = 0; i < data.length; i++) {
        var row = data[i];
        if (row[2]) { // มีชื่อนักเรียน
          records.push({
            timestamp: row[0] ? String(row[0]) : "-",
            studentId: row[1] ? String(row[1]) : "-",
            studentName: String(row[2]),
            studentClass: row[3] ? String(row[3]) : "-",
            studentNo: row[4] ? String(row[4]) : "-",
            levelTitle: row[5] ? String(row[5]) : "-",
            score: Number(row[6]) || 0,
            stars: Number(row[7]) || 0,
            timeSpent: Number(row[8]) || 0,
            correctCount: Number(row[9]) || 0,
            totalQuestions: Number(row[10]) || 0
          });
        }
      }
    }

    // 3. อ่านคลังข้อสอบ (Questions)
    var questions = getCloudQuestions(ss);
    
    return ContentService.createTextOutput(
      JSON.stringify({
        status: "success",
        updatedAt: new Date().toISOString(),
        settings: settings,
        count: records.length,
        records: records,
        questions: questions
      })
    ).setMimeType(ContentService.MimeType.JSON);
    
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: "error", message: err.toString(), records: [], questions: [] })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var data = {};
    if (e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = e.parameter;
      }
    } else if (e.parameter) {
      data = e.parameter;
    }

    // กรณีที่ 1: บันทึกการตั้งค่าระบบ (ชื่อครู / โหมดดันเจี้ยน)
    if (data.action === 'saveSettings') {
      var updatedSettings = saveSystemSettings(ss, data);
      return ContentService.createTextOutput(
        JSON.stringify({ status: "success", message: "บันทึกการตั้งค่าระบบลง Sheet เรียบร้อยแล้ว", settings: updatedSettings })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // กรณีที่ 2: บันทึกคลังข้อสอบ (Questions)
    if (data.action === 'saveQuestions') {
      var levelsPayload = data.levels ? (typeof data.levels === 'string' ? JSON.parse(data.levels) : data.levels) : [];
      saveCloudQuestions(ss, levelsPayload);
      return ContentService.createTextOutput(
        JSON.stringify({ status: "success", message: "บันทึกคลังข้อสอบลง Sheet เรียบร้อยแล้ว" })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // กรณีที่ 3: บันทึกคะแนนของนักเรียน
    var scoreSheet = getOrCreateScoreSheet(ss);
    var timestamp = Utilities.formatDate(new Date(), "Asia/Bangkok", "dd/MM/yyyy HH:mm:ss");
    var studentId = data.studentId || "-";
    var studentName = data.studentName || "-";
    var studentClass = data.studentClass || "-";
    var studentNo = data.studentNo || "-";
    var levelTitle = data.levelTitle || data.mode || "ทบทวนสูตร Excel ม.5";
    var score = data.score !== undefined ? Number(data.score) : 0;
    var stars = data.stars !== undefined ? Number(data.stars) : 0;
    var timeSpent = data.timeSpent !== undefined ? Number(data.timeSpent) : 0;
    var correctCount = data.correctCount !== undefined ? Number(data.correctCount) : 0;
    var totalQuestions = data.totalQuestions !== undefined ? Number(data.totalQuestions) : 0;
    var formulaLog = "-";
    if (data.formulaLog) {
      formulaLog = typeof data.formulaLog === 'string' ? data.formulaLog : JSON.stringify(data.formulaLog);
    }

    var row = [
      timestamp,
      studentId,
      studentName,
      studentClass,
      studentNo,
      levelTitle,
      score,
      stars,
      timeSpent,
      correctCount,
      totalQuestions,
      formulaLog
    ];

    scoreSheet.appendRow(row);
    var lastRow = scoreSheet.getLastRow();
    scoreSheet.getRange(lastRow, 3, 1, 8).setHorizontalAlignment("center");

    return ContentService.createTextOutput(
      JSON.stringify({ status: "success", row: lastRow, message: "บันทึกคะแนนลง Google Sheet เรียบร้อยแล้ว" })
    ).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: "error", error: error.toString() })
    ).setMimeType(ContentService.MimeType.JSON);

  } finally {
    lock.releaseLock();
  }
}

/**
 * จัดการชีตประวัติคะแนน
 */
/**
 * ฟังก์ชันสำหรับทดสอบการทำงาน หรือกด 'เรียกใช้' ใน Apps Script เพื่อสร้างชีตเริ่มต้น
 */
function setup() {
  testRun();
}

function testRun() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    Logger.log("❌ ไม่พบ Google Sheet: กรุณาเปิด Apps Script จากเมนู 'ส่วนขยาย' ➔ 'Apps Script' ภายใน Google Sheet");
    return;
  }
  
  var scoreSheet = getOrCreateScoreSheet(ss);
  var settings = getOrCreateSettingsSheet(ss);
  
  // สร้างและเติมโจทย์มาตรฐาน 16 ข้อลงในชีต 'คลังข้อสอบ'
  var qSheet = ss.getSheetByName("คลังข้อสอบ");
  if (!qSheet || qSheet.getLastRow() <= 1) {
    saveCloudQuestions(ss, []);
  }
  
  Logger.log("✅ สร้างชีต 'บันทึกคะแนน' เรียบร้อย: " + scoreSheet.getName());
  Logger.log("✅ สร้างชีต 'ตั้งค่าระบบ' เรียบร้อย: ครูผู้สอน = " + settings.teacherName + ", โหมด = " + settings.dungeonMode);
  Logger.log("✅ สร้างชีต 'คลังข้อสอบ' พร้อมเติมโจทย์มาตรฐาน 16 ข้อเรียบร้อย!");
  Logger.log("🎉 ระบบพร้อมใช้งาน 100% แล้วครับ!");
}

/**
 * จัดการชีตประวัติคะแนน
 */
function getOrCreateScoreSheet(ss) {
  if (!ss || typeof ss.getSheetByName !== 'function') {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  }
  if (!ss) return null;

  var sheet = ss.getSheetByName("บันทึกคะแนน");
  if (!sheet) {
    sheet = ss.getSheets()[0];
    sheet.setName("บันทึกคะแนน");
  }

  if (sheet.getLastRow() === 0) {
    var headers = [
      "วันเวลาที่บันทึก (Timestamp)",
      "รหัสนักเรียน",
      "ชื่อ - นามสกุล",
      "ชั้น / ห้อง",
      "เลขที่",
      "โหมด / ด่านที่เล่น",
      "คะแนนที่ได้ (Score)",
      "ดาว (Stars)",
      "เวลาที่ใช้ (วินาที)",
      "จำนวนข้อที่ตอบถูก",
      "จำนวนข้อทั้งหมด",
      "ประวัติสูตรที่ตอบ (Formula Log)"
    ];
    sheet.appendRow(headers);
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground("#107c41");
    headerRange.setFontColor("#ffffff");
    headerRange.setFontWeight("bold");
    headerRange.setHorizontalAlignment("center");
    sheet.setFrozenRows(1);
  }

  return sheet;
}

/**
 * จัดการชีตการตั้งค่าระบบ (ชื่อครู / โหมดเกม)
 */
function getOrCreateSettingsSheet(ss) {
  if (!ss || typeof ss.getSheetByName !== 'function') {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  }
  if (!ss) {
    return {
      teacherName: "ครูหัสวรรษ เหมือนมาศ",
      dungeonMode: "adventure",
      masterPin: "1234"
    };
  }

  var sheet = ss.getSheetByName("ตั้งค่าระบบ");
  if (!sheet) {
    sheet = ss.insertSheet("ตั้งค่าระบบ");
    sheet.appendRow(["ตัวแปรตั้งค่า (Key)", "ค่าที่บันทึก (Value)", "คำอธิบาย"]);
    sheet.getRange(1, 1, 1, 3).setBackground("#1e293b").setFontColor("#ffffff").setFontWeight("bold");
    sheet.appendRow(["teacherName", "ครูหัสวรรษ เหมือนมาศ", "ชื่อ-นามสกุลครูผู้สอนบนเกียรติบัตร"]);
    sheet.appendRow(["dungeonMode", "adventure", "โหมดดันเจี้ยน: adventure (ผจญภัย) หรือ exam (สอบจริงจัง)"]);
    sheet.appendRow(["masterPin", "1234", "รหัส PIN เข้าห้องควบคุมเจ้าของดันเจี้ยน"]);
    sheet.appendRow(["updatedAt", new Date().toISOString(), "เวลาแก้ไขล่าสุด"]);
  }

  var data = sheet.getDataRange().getValues();
  var settings = {
    teacherName: "ครูหัสวรรษ เหมือนมาศ",
    dungeonMode: "adventure",
    masterPin: "1234"
  };

  var hasMasterPin = false;
  for (var i = 1; i < data.length; i++) {
    var key = String(data[i][0]).trim();
    var val = String(data[i][1]).trim();
    if (key === 'teacherName' && val) settings.teacherName = val;
    if (key === 'dungeonMode' && val) settings.dungeonMode = val;
    if (key === 'masterPin' && val) {
      settings.masterPin = val;
      hasMasterPin = true;
    }
  }

  // หากชีตเดิมยังไม่มีแถว masterPin ให้เพิ่มต่อท้ายอัตโนมัติ
  if (!hasMasterPin) {
    sheet.appendRow(["masterPin", "1234", "รหัส PIN เข้าห้องควบคุมเจ้าของดันเจี้ยน"]);
  }

  return settings;
}

/**
 * บันทึกการตั้งค่าระบบ
 */
function saveSystemSettings(ss, data) {
  if (!ss || typeof ss.getSheetByName !== 'function') {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  }
  if (!data) {
    data = {};
  }
  if (!ss) {
    return {
      teacherName: data.teacherName || "ครูหัสวรรษ เหมือนมาศ",
      dungeonMode: data.dungeonMode || "adventure",
      masterPin: data.masterPin || "1234"
    };
  }

  var sheet = ss.getSheetByName("ตั้งค่าระบบ");
  if (!sheet) {
    getOrCreateSettingsSheet(ss);
    sheet = ss.getSheetByName("ตั้งค่าระบบ");
  }

  var rows = sheet.getDataRange().getValues();
  var updated = {
    teacherName: data.teacherName || "ครูหัสวรรษ เหมือนมาศ",
    dungeonMode: data.dungeonMode || "adventure",
    masterPin: data.masterPin || "1234"
  };

  var foundPin = false;
  for (var i = 1; i < rows.length; i++) {
    var key = String(rows[i][0]).trim();
    if (key === 'teacherName' && data.teacherName) {
      sheet.getRange(i + 1, 2).setValue(data.teacherName);
    }
    if (key === 'dungeonMode' && data.dungeonMode) {
      sheet.getRange(i + 1, 2).setValue(data.dungeonMode);
    }
    if (key === 'masterPin') {
      foundPin = true;
      if (data.masterPin) {
        sheet.getRange(i + 1, 2).setValue("'" + String(data.masterPin));
      }
    }
    if (key === 'updatedAt') {
      sheet.getRange(i + 1, 2).setValue(new Date().toISOString());
    }
  }

  if (!foundPin && data.masterPin) {
    sheet.appendRow(["masterPin", "'" + String(data.masterPin), "รหัส PIN เข้าห้องควบคุมเจ้าของดันเจี้ยน"]);
  }

  return updated;
}

/**
 * ดึงโจทย์ข้อสอบจาก Sheet "คลังข้อสอบ"
 */
function getCloudQuestions(ss) {
  if (!ss || typeof ss.getSheetByName !== 'function') {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  }
  if (!ss) return [];

  var sheet = ss.getSheetByName("คลังข้อสอบ");
  if (!sheet || sheet.getLastRow() <= 1) return [];

  // ใช้ getDisplayValues() เพื่ออ่านข้อความตรงตามที่ปรากฏในตาราง
  var data = sheet.getRange(2, 1, sheet.getLastRow() - 1, 8).getDisplayValues();
  var questions = [];

  for (var i = 0; i < data.length; i++) {
    var row = data[i];
    if (row[0] && row[2]) { // มี Stage และชื่อโจทย์
      var expectedStr = String(row[5] || '').replace(/^'/, '');
      var formulas = expectedStr ? expectedStr.split(',').map(function(s) { return s.trim(); }) : [];
      
      questions.push({
        stageId: Number(row[0]) || 1,
        id: String(row[1] || ('q-' + (i + 1))),
        title: String(row[2]),
        description: String(row[3] || ''),
        targetCell: String(row[4] || 'C7').toUpperCase(),
        expectedFormulas: formulas,
        hint: String(row[6] || ''),
        formulaType: String(row[7] || 'AVERAGE')
      });
    }
  }

  return questions;
}

/**
 * บันทึก/อัปเดตคลังข้อสอบลง Sheet "คลังข้อสอบ"
 */
function saveCloudQuestions(ss, levelsData) {
  if (!ss || typeof ss.getSheetByName !== 'function') {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  }
  if (!ss) return false;

  var sheet = ss.getSheetByName("คลังข้อสอบ");
  if (!sheet) {
    sheet = ss.insertSheet("คลังข้อสอบ");
  }

  sheet.clearContents();
  
  // กำหนดให้คอลัมน์ทั้งหมดเป็น Plain Text (ข้อความธรรมดา) เพื่อไม่ให้ Sheet ทำงานเป็นสูตร
  sheet.getRange(1, 1, Math.max(sheet.getMaxRows(), 50), 8).setNumberFormat("@");

  var headers = [
    "Stage (1-4)",
    "Question ID",
    "หัวข้อโจทย์",
    "รายละเอียดโจทย์",
    "เซลล์เป้าหมาย",
    "สูตรเฉลย (คั่นด้วยจุลภาค)",
    "คำใบ้",
    "ประเภทสูตร"
  ];
  sheet.appendRow(headers);
  var headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setBackground("#0284c7");
  headerRange.setFontColor("#ffffff");
  headerRange.setFontWeight("bold");
  headerRange.setHorizontalAlignment("center");
  sheet.setFrozenRows(1);

  if (Array.isArray(levelsData) && levelsData.length > 0) {
    levelsData.forEach(function(stage) {
      if (stage && Array.isArray(stage.questions)) {
        stage.questions.forEach(function(q) {
          var expected = (q.expectedFormulas || []).join(', ');
          // ใส่เครื่องหมาย ' นำหน้าสูตรเพื่อป้องกันไม่ให้ Google Sheet คำนวณเป็นสูตร
          var safeFormula = "'" + expected.replace(/^'/, '');
          sheet.appendRow([
            stage.id,
            "'" + q.id,
            q.title,
            q.description,
            q.targetCell,
            safeFormula,
            q.hint || '',
            q.formulaType || q.type || 'AVERAGE'
          ]);
        });
      }
    });
  } else {
    populateDefaultQuestions(sheet);
  }

  return true;
}

/**
 * เติมโจทย์มาตรฐาน 16 ข้อ (ด่าน 1-4) ลงในตารางคลังข้อสอบอัตโนมัติ
 */
function populateDefaultQuestions(sheet) {
  var defaultQuestions = [
    // Stage 1
    [1, "'1-1", "หาคะแนนสูงสุด (MAX)", "จงหาคะแนนสอบวิชาคณิตศาสตร์ที่สูงที่สุดของนักเรียนทั้ง 5 คน (จากแถวที่ 2 ถึง 6)", "C7", "'=MAX(C2:C6), =MAX(C2,C3,C4,C5,C6)", "ใช้ฟังก์ชัน =MAX(ช่วงข้อมูล) เช่น =MAX(C2:C6)", "MAX"],
    [1, "'1-2", "หาคะแนนต่ำสุด (MIN)", "จงหาคะแนนสอบที่ต่ำที่สุดของนักเรียนในห้องเพื่อวางแผนจัดกิจกรรมติวเสริม", "C8", "'=MIN(C2:C6), =MIN(C2,C3,C4,C5,C6)", "ใช้ฟังก์ชัน =MIN(ช่วงข้อมูล) เช่น =MIN(C2:C6)", "MIN"],
    [1, "'1-3", "คำนวณคะแนนเฉลี่ย (AVERAGE)", "จงคำนวณคะแนนเฉลี่ยของนักเรียนทั้งห้องเพื่อรายงานผลการเรียน", "C9", "'=AVERAGE(C2:C6), =AVERAGE(C2,C3,C4,C5,C6)", "ใช้ฟังก์ชัน =AVERAGE(ช่วงข้อมูล) เช่น =AVERAGE(C2:C6)", "AVERAGE"],
    [1, "'1-4", "ยอดขายเครื่องดื่มเฉลี่ย (AVERAGE)", "ชมรมสหกรณ์โรงเรียนต้องการทราบยอดขายเฉลี่ยต่อวันของสัปดาห์นี้ (จันทร์ - ศุกร์)", "B8", "'=AVERAGE(B2:B6)", "คำนวณค่าเฉลี่ยของช่วงยอดขาย B2:B6 โดยใช้ =AVERAGE(B2:B6)", "AVERAGE"],
    
    // Stage 2
    [2, "'2-1", "หาค่ามัธยฐานเงินเดือน (MEDIAN)", "มีข้อมูลเงินเดือนพนักงาน 7 คน โดยมีผู้จัดการเงินเดือนสูงมาก จงหามัธยฐานของเงินเดือน (B2:B8)", "B9", "'=MEDIAN(B2:B8)", "ใช้ฟังก์ชัน =MEDIAN(ช่วงข้อมูล) เช่น =MEDIAN(B2:B8)", "MEDIAN"],
    [2, "'2-2", "หาไซส์เสื้อยอดฮิตด้วยฐานนิยม (MODE)", "ชมรมสั่งเสื้อกีฬาสี มีขนาดรอบอกเสื้อ (นิ้ว) ของสมาชิก จงหาไซส์ที่มีคนสั่งซ้ำกันมากที่สุด (ฐานนิยม)", "B8", "'=MODE(B2:B7), =MODE.SNGL(B2:B7)", "ใช้ฟังก์ชัน =MODE(ช่วงข้อมูล) เช่น =MODE(B2:B7)", "MODE"],
    [2, "'2-3", "หาค่ามัธยฐานอายุสมาชิก (MEDIAN)", "กิจกรรมชมรมบอร์ดเกมมีสมาชิก 6 คน จงหามัธยฐาน (ค่ากึ่งกลาง) ของอายุสมาชิกทั้งหมด (C2:C7)", "C8", "'=MEDIAN(C2:C7)", "ใช้ฟังก์ชัน =MEDIAN(C2:C7)", "MEDIAN"],
    [2, "'2-4", "คะแนนความพึงพอใจยอดนิยม (MODE)", "แบบประเมินความพึงพอใจการใช้ห้องสมุด (คะแนน 1-5) จงหาคะแนนที่นักเรียนโหวตให้มากที่สุด (ฐานนิยม)", "B9", "'=MODE(B2:B8), =MODE.SNGL(B2:B8)", "ใช้ฟังก์ชัน =MODE(B2:B8)", "MODE"],

    // Stage 3
    [3, "'3-1", "เกณฑ์ผ่านการทดสอบ (IF >= 50)", "หากคะแนนสอบวิชาคอมพิวเตอร์ (ช่อง B2) มีค่าตั้งแต่ 50 คะแนนขึ้นไป ให้แสดง 'ผ่าน' หากน้อยกว่าให้แสดง 'ตก'", "C2", "'=IF(B2>=50,\"ผ่าน\",\"ตก\")", "โครงสร้าง =IF(เงื่อนไข, ผลถ้าจริง, ผลถ้าเท็จ) เช่น =IF(B2>=50,\"ผ่าน\",\"ตก\")", "IF"],
    [3, "'3-2", "คำนวณส่วนลดร้านค้า (IF > 500)", "หากยอดซื้อ (ช่อง B2) มากกว่า 500 บาท ให้ได้ส่วนลด 50 บาท หากไม่ถึงให้ได้ส่วนลด 0 บาท", "C2", "'=IF(B2>500,50,0)", "โครงสร้าง =IF(B2>500,50,0) ไม่ต้องใส่เครื่องหมายคำพูดครอบตัวเลข", "IF"],
    [3, "'3-3", "ตรวจสอบสต็อกสินค้า (IF <= 5)", "หากจำนวนสินค้าคงเหลือ (ช่อง C2) มีค่าน้อยกว่าหรือเท่ากับ 5 ชิ้น ให้แจ้งเตือนว่า 'สั่งเพิ่ม' หากมากกว่าให้แสดง 'ปกติ'", "D2", "'=IF(C2<=5,\"สั่งเพิ่ม\",\"ปกติ\")", "ใช้เงื่อนไข C2<=5 ในฟังก์ชัน =IF(C2<=5,\"สั่งเพิ่ม\",\"ปกติ\")", "IF"],
    [3, "'3-4", "ค่าจัดส่งพัสดุ (IF <= 10)", "ร้านค้าออนไลน์: ถ้าน้ำหนักพัสดุ (ช่อง B2) ไม่เกิน 10 กิโลกรัม คิดค่าส่ง 5 บาท หากเกิน 10 กก. คิดค่าส่ง 0 บาท (ส่งฟรี)", "C2", "'=IF(B2<=10,5,0)", "ใช้ฟังก์ชัน =IF(B2<=10,5,0)", "IF"],

    // Stage 4
    [4, "'4-1", "ประเมินเกียรตินิยม (IF + AVERAGE)", "หากคะแนนเฉลี่ยทั้ง 3 วิชา (ช่อง B2 ถึง D2) มีค่าตั้งแต่ 80 คะแนนขึ้นไป ให้ได้ 'เกียรตินิยม' หากไม่ถึงให้ได้ 'ทั่วไป'", "E2", "'=IF(AVERAGE(B2:D2)>=80,\"เกียรตินิยม\",\"ทั่วไป\")", "ซ้อน AVERAGE ในเงื่อนไขของ IF: =IF(AVERAGE(B2:D2)>=80,\"เกียรตินิยม\",\"ทั่วไป\")", "IF"],
    [4, "'4-2", "ค้นหาผู้ได้คะแนนสูงสุดประจำวิชา (IF + MAX)", "หากคะแนนของนักเรียนในช่อง B2 เท่ากับคะแนนสูงสุดของห้อง (MAX ของช่วง B2 ถึง B5) ให้แสดง 'TOP' หากไม่ใช่ให้แสดง '-'", "C2", "'=IF(B2=MAX(B2:B5),\"TOP\",\"-\")", "ใช้ฟังก์ชัน =IF(B2=MAX(B2:B5),\"TOP\",\"-\")", "IF"],
    [4, "'4-3", "ตรวจสอบการสอบซ่อม (IF + MIN)", "หากคะแนนสอบต่ำที่สุดของนักเรียน (MIN ของช่วง B2 ถึง D2) น้อยกว่า 50 คะแนน ให้แสดง 'ต้องสอบซ่อม' หากผ่านทุกวิชาให้แสดง 'ผ่านทั้งหมด'", "E2", "'=IF(MIN(B2:D2)<50,\"ต้องสอบซ่อม\",\"ผ่านทั้งหมด\")", "ใช้ฟังก์ชัน =IF(MIN(B2:D2)<50,\"ต้องสอบซ่อม\",\"ผ่านทั้งหมด\")", "IF"],
    [4, "'4-4", "โบนัสประจำปีพนักงาน (IF + AVERAGE)", "หากคะแนนประเมินเฉลี่ย 2 ไตรมาส (ช่อง B2 ถึง C2) ตั้งแต่ 85 คะแนนขึ้นไป ให้รับโบนัส 5,000 บาท หากไม่ถึงให้รับ 2,000 บาท", "D2", "'=IF(AVERAGE(B2:C2)>=85,5000,2000)", "ใช้สูตร =IF(AVERAGE(B2:C2)>=85,5000,2000)", "IF"]
  ];

  defaultQuestions.forEach(function(row) {
    sheet.appendRow(row);
  });
}
