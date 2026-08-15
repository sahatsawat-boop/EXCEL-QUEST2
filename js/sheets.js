/**
 * ระบบเชื่อมต่อ Google Sheets และคลังข้อมูลสถิติสำหรับครูผู้สอน (Dungeon Master)
 * รองรับ: Google Apps Script Webhook, LocalStorage Cache, Analytics Dashboard, CSV Export (UTF-8 BOM ภาษาไทย)
 */

const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbzHwMu32yVUXD3j1ODt8SH9ryHEUeXwVvRFPvUSknZAWXZUEl5kp41zi469J-Msf5Gc/exec';

const SheetsManager = {
  STORAGE_KEY_URL: 'excel_game_sheets_url',
  STORAGE_KEY_RECORDS: 'excel_game_student_records',
  STORAGE_KEY_PROFILE: 'excel_game_current_profile',
  STORAGE_KEY_ERROR_LOGS: 'excel_game_error_logs',

  getWebhookUrl() {
    return localStorage.getItem(this.STORAGE_KEY_URL) || DEFAULT_GAS_URL;
  },

  setWebhookUrl(url) {
    if (url) {
      localStorage.setItem(this.STORAGE_KEY_URL, url.trim());
    } else {
      localStorage.removeItem(this.STORAGE_KEY_URL);
    }
  },

  getCurrentProfile() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY_PROFILE);
      return data ? JSON.parse(data) : { studentId: '', name: '', studentClass: '', studentNo: '' };
    } catch (e) {
      return { studentId: '', name: '', studentClass: '', studentNo: '' };
    }
  },

  saveCurrentProfile(profile) {
    localStorage.setItem(this.STORAGE_KEY_PROFILE, JSON.stringify(profile));
  },

  clearCurrentProfile() {
    localStorage.removeItem(this.STORAGE_KEY_PROFILE);
  },

  getAllLocalRecords() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY_RECORDS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  /**
   * ดึงประวัติคะแนนทั้งหมดและการตั้งค่าระบบจาก Google Sheet (Cloud Live Sync)
   */
  async fetchCloudRecords() {
    const url = this.getWebhookUrl();
    if (!url) return this.getAllLocalRecords();

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      if (response.ok) {
        const data = await response.json();
        if (data && data.status === 'success') {
          // ซิงค์การตั้งค่าระบบจาก Google Sheet (ชื่อครู / โหมด / PIN)
          if (data.settings && window.LevelManager) {
            if (data.settings.teacherName) {
              window.LevelManager.setTeacherName(data.settings.teacherName);
            }
            if (data.settings.dungeonMode) {
              window.LevelManager.setDungeonMode(data.settings.dungeonMode);
            }
            if (data.settings.masterPin) {
              window.LevelManager.setMasterPin(String(data.settings.masterPin));
            }
          }

          // ซิงค์คลังข้อสอบจาก Google Sheet (ถ้ามีข้อมูลในชีต)
          if (Array.isArray(data.questions) && data.questions.length > 0 && window.LevelManager) {
            this._mergeCloudQuestions(data.questions);
          }

          if (Array.isArray(data.records)) {
            this._mergeCloudRecords(data.records);
          }
          return this.getAllLocalRecords();
        }
      }
    } catch (err) {
      console.info('Cloud sync notice: Using local cache records.', err);
    }
    return this.getAllLocalRecords();
  },

  _mergeCloudQuestions(cloudQuestions) {
    if (!cloudQuestions || !Array.isArray(cloudQuestions) || cloudQuestions.length === 0) return;
    const levels = window.LevelManager.getLevels();
    
    cloudQuestions.forEach(cq => {
      const stage = levels.find(l => l.id === cq.stageId);
      if (stage) {
        const existingQ = stage.questions.find(q => String(q.id) === String(cq.id));
        if (existingQ) {
          existingQ.title = cq.title || existingQ.title;
          existingQ.description = cq.description || existingQ.description;
          existingQ.targetCell = cq.targetCell || existingQ.targetCell;
          if (Array.isArray(cq.expectedFormulas) && cq.expectedFormulas.length > 0) {
            existingQ.expectedFormulas = cq.expectedFormulas;
          }
          existingQ.hint = cq.hint || existingQ.hint;
        } else {
          stage.questions.push({
            id: cq.id,
            title: cq.title,
            description: cq.description,
            targetCell: cq.targetCell,
            expectedFormulas: cq.expectedFormulas,
            hint: cq.hint,
            formulaType: cq.formulaType || 'AVERAGE',
            blocks: ["=", cq.formulaType || "AVERAGE", "(", "C2:C6", ")", "B2:B6", "50", ","],
            table: stage.questions[0]?.table || { columns: ["A","B","C"], headers: ["A","B","C"], grid: [] }
          });
        }
      }
    });

    window.LevelManager.saveLevels(levels);
  },

  /**
   * ส่งคลังข้อสอบทั้งหมดขึ้นบันทึกลง Google Sheet
   */
  async saveCloudQuestions(levels) {
    const url = this.getWebhookUrl();
    if (!url) return { success: false };

    try {
      const formData = new URLSearchParams();
      formData.append('action', 'saveQuestions');
      formData.append('levels', JSON.stringify(levels || window.LevelManager.getLevels()));

      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString()
      });
      return { success: true };
    } catch (err) {
      console.warn('Save cloud questions warning:', err);
      return { success: false };
    }
  },

  /**
   * บันทึกการตั้งค่าระบบ (ชื่อครู / โหมด / PIN) ขึ้น Google Sheet
   */
  async saveCloudSettings(settings) {
    const url = this.getWebhookUrl();
    if (!url) return { success: false };

    try {
      const formData = new URLSearchParams();
      formData.append('action', 'saveSettings');
      if (settings.teacherName) formData.append('teacherName', settings.teacherName);
      if (settings.dungeonMode) formData.append('dungeonMode', settings.dungeonMode);
      if (settings.masterPin) formData.append('masterPin', String(settings.masterPin));

      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString()
      });
      return { success: true };
    } catch (err) {
      console.warn('Save cloud settings warning:', err);
      return { success: false };
    }
  },

  _mergeCloudRecords(cloudRecords) {
    if (!cloudRecords || !Array.isArray(cloudRecords)) return;
    const local = this.getAllLocalRecords();
    const map = new Map();

    // บันทึกสถิติท้องถิ่นลง Map
    local.forEach(r => {
      const k = `${r.timestamp}_${r.studentName}_${r.levelTitle}_${r.score}`;
      map.set(k, r);
    });

    // รวมสถิติจาก Cloud
    cloudRecords.forEach(r => {
      const k = `${r.timestamp}_${r.studentName}_${r.levelTitle}_${r.score}`;
      if (!map.has(k)) {
        map.set(k, r);
      }
    });

    const merged = Array.from(map.values());
    localStorage.setItem(this.STORAGE_KEY_RECORDS, JSON.stringify(merged));
  },

  /**
   * บันทึกข้อผิดพลาดในการพิมพ์สูตรเพื่อนำไปวิเคราะห์จุดอ่อนสำหรับคุณครู
   */
  logFormulaMistake(formulaType, userFormula, errorReason) {
    try {
      const existing = JSON.parse(localStorage.getItem(this.STORAGE_KEY_ERROR_LOGS) || '[]');
      existing.push({
        timestamp: new Date().toISOString(),
        formulaType: formulaType || 'GENERAL',
        userFormula: userFormula,
        errorReason: errorReason
      });
      localStorage.setItem(this.STORAGE_KEY_ERROR_LOGS, JSON.stringify(existing));
    } catch (e) {
      console.warn('Error logging mistake:', e);
    }
  },

  /**
   * วิเคราะห์สถิติภาพรวมสำหรับห้องควบคุมเจ้าของดันเจี้ยน (Dungeon Master Analytics)
   */
  getAnalyticsSummary() {
    const records = this.getAllLocalRecords();
    let totalAttempts = records.length;
    let totalScoreSum = 0;
    let perfectClears = 0;

    const classRooms = new Set();

    records.forEach(r => {
      totalScoreSum += (r.score || 0);
      if (r.stars === 3) perfectClears++;
      if (r.studentClass) classRooms.add(r.studentClass);
    });

    const avgScore = totalAttempts > 0 ? Math.round(totalScoreSum / totalAttempts) : 0;

    // คำนวณความแม่นยำรายสูตร (Formula Accuracy)
    const formulaStats = {
      'MAX': { correct: 0, total: 0 },
      'MIN': { correct: 0, total: 0 },
      'AVERAGE': { correct: 0, total: 0 },
      'MEDIAN': { correct: 0, total: 0 },
      'MODE': { correct: 0, total: 0 },
      'IF': { correct: 0, total: 0 }
    };

    records.forEach(r => {
      (r.formulaLog || []).forEach(f => {
        const formulaStr = (f.userFormula || '').toUpperCase();
        Object.keys(formulaStats).forEach(fn => {
          if (formulaStr.includes(fn)) {
            formulaStats[fn].total++;
            if (f.isCorrect) formulaStats[fn].correct++;
          }
        });
      });
    });

    const formulaAccuracy = {};
    Object.keys(formulaStats).forEach(fn => {
      const item = formulaStats[fn];
      formulaAccuracy[fn] = item.total > 0 ? Math.round((item.correct / item.total) * 100) : 100;
    });

    let errorLogs = [];
    try {
      errorLogs = JSON.parse(localStorage.getItem(this.STORAGE_KEY_ERROR_LOGS) || '[]');
    } catch (e) {}

    const pitfallCounts = {
      'ลืมใส่เครื่องหมายคำพูด ("...") ในสูตร IF': 0,
      'ลืมเครื่องหมายเท่ากับ (=) หน้าสูตร': 0,
      'วงเล็บเปิดและปิดไม่ครบคู่': 0,
      'เลือกช่วงเซลล์ไม่ตรงกับข้อมูลโจทย์': 0,
      'สับสนระหว่าง AVERAGE และ MEDIAN': 0
    };

    errorLogs.forEach(err => {
      const reason = err.errorReason || '';
      if (reason.includes('ฟันหนู') || reason.includes('คำพูด')) {
        pitfallCounts['ลืมใส่เครื่องหมายคำพูด ("...") ในสูตร IF']++;
      } else if (reason.includes('เท่ากับ')) {
        pitfallCounts['ลืมเครื่องหมายเท่ากับ (=) หน้าสูตร']++;
      } else if (reason.includes('วงเล็บ')) {
        pitfallCounts['วงเล็บเปิดและปิดไม่ครบคู่']++;
      } else if (reason.includes('ช่วง')) {
        pitfallCounts['เลือกช่วงเซลล์ไม่ตรงกับข้อมูลโจทย์']++;
      }
    });

    return {
      totalAttempts,
      avgScore,
      perfectClears,
      classRooms: Array.from(classRooms),
      formulaAccuracy,
      pitfallCounts,
      records: [...records].reverse()
    };
  },

  /**
   * ดึงข้อมูลสำหรับหอเกียรติยศ (Hall of Fame Leaderboard)
   * รวมคะแนนสะสม ดาวรวม และเวลารวม จากทุกด่านที่นักเรียนแต่ละคนเล่น
   */
  getLeaderboard(filterClass = 'all') {
    const records = this.getAllLocalRecords();
    const studentMap = new Map();

    records.forEach(r => {
      const sId = (r.studentId || '').trim();
      const sName = (r.studentName || '').trim();
      const sClass = (r.studentClass || '').trim();
      const sNo = (r.studentNo || '').trim();
      const key = `${sId}_${sName}_${sClass}_${sNo}`;
      const stageKey = (r.levelTitle || 'Stage').trim();

      if (!studentMap.has(key)) {
        studentMap.set(key, {
          studentId: sId || '-',
          name: sName || 'จอมเวทฝึกหัด',
          studentClass: sClass || '-',
          studentNo: sNo || '-',
          stageBest: new Map() // stageKey -> { score, stars, timeSpent, timestamp }
        });
      }

      const student = studentMap.get(key);
      const curStage = student.stageBest.get(stageKey);
      const scoreNum = Number(r.score) || 0;
      const starsNum = Number(r.stars) || 0;
      const timeNum = Number(r.timeSpent) || 0;

      if (!curStage) {
        student.stageBest.set(stageKey, {
          score: scoreNum,
          stars: starsNum,
          timeSpent: timeNum,
          timestamp: r.timestamp
        });
      } else {
        // อัปเดตสถิติที่ดีที่สุดสำหรับด่านนี้ (คะแนนสูงสุด หรือเวลาเร็วกว่า)
        if (scoreNum > curStage.score || (scoreNum === curStage.score && timeNum < curStage.timeSpent)) {
          student.stageBest.set(stageKey, {
            score: scoreNum,
            stars: Math.max(curStage.stars, starsNum),
            timeSpent: scoreNum > curStage.score ? timeNum : Math.min(curStage.timeSpent, timeNum),
            timestamp: r.timestamp
          });
        }
      }
    });

    // รวบรวมคะแนนสะสมรวมทุกด่านของนักเรียนแต่ละคน
    const list = Array.from(studentMap.values()).map(student => {
      let sumScore = 0;
      let sumStars = 0;
      let sumTime = 0;

      student.stageBest.forEach(st => {
        sumScore += st.score;
        sumStars += st.stars;
        sumTime += st.timeSpent;
      });

      return {
        studentId: student.studentId,
        name: student.name,
        studentClass: student.studentClass,
        studentNo: student.studentNo,
        totalScore: sumScore,
        stars: sumStars,
        timeSpent: sumTime,
        stagesCleared: student.stageBest.size
      };
    });

    let filtered = list;
    if (filterClass !== 'all') {
      filtered = filtered.filter(s => 
        s.studentClass === filterClass || 
        s.studentClass.replace(/[^0-9/]/g, '') === filterClass.replace(/[^0-9/]/g, '')
      );
    }

    filtered.sort((a, b) => b.totalScore - a.totalScore || a.timeSpent - b.timeSpent);
    return filtered.slice(0, 20);
  },

  /**
   * บันทึกคะแนนลง LocalStorage และส่งเข้า Google Sheet
   */
  async submitScore(scoreData) {
    const profile = this.getCurrentProfile();
    const timestamp = new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });

    const payload = {
      timestamp: timestamp,
      studentId: profile.studentId || '-',
      studentName: profile.name || 'ไม่ระบุชื่อ',
      studentClass: profile.studentClass || '-',
      studentNo: profile.studentNo || '-',
      levelId: scoreData.levelId || 1,
      levelTitle: scoreData.levelTitle || 'ทั่วไป',
      score: scoreData.score || 0,
      stars: scoreData.stars || 0,
      timeSpent: scoreData.timeSpent || 0,
      correctCount: scoreData.correctCount || 0,
      totalQuestions: scoreData.totalQuestions || 0,
      formulaLog: scoreData.formulaLog || []
    };

    const localRecords = this.getAllLocalRecords();
    localRecords.push(payload);
    localStorage.setItem(this.STORAGE_KEY_RECORDS, JSON.stringify(localRecords));

    const webhookUrl = this.getWebhookUrl();
    if (!webhookUrl) {
      return {
        success: true,
        sheetSynced: false,
        message: 'บันทึกคะแนนในเครื่องเรียบร้อย (ยังไม่ได้ผูก Google Sheet)'
      };
    }

    try {
      const formData = new URLSearchParams();
      formData.append('studentId', payload.studentId);
      formData.append('studentName', payload.studentName);
      formData.append('studentClass', payload.studentClass);
      formData.append('studentNo', payload.studentNo);
      formData.append('levelTitle', payload.levelTitle);
      formData.append('score', payload.score);
      formData.append('stars', payload.stars);
      formData.append('timeSpent', payload.timeSpent);
      formData.append('correctCount', payload.correctCount);
      formData.append('totalQuestions', payload.totalQuestions);
      formData.append('formulaLog', JSON.stringify(payload.formulaLog));

      await fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: formData.toString()
      });

      return {
        success: true,
        sheetSynced: true,
        message: 'บันทึกข้อมูลคะแนนส่งเข้า Google Sheet สำเร็จเรียบร้อย! 🎉'
      };
    } catch (err) {
      console.warn('Google Sheet submission warning:', err);
      return {
        success: true,
        sheetSynced: false,
        message: 'บันทึกในเครื่องเรียบร้อย (การเชื่อมต่อ Sheet ขัดข้อง)'
      };
    }
  },

  /**
   * ส่งออกข้อมูลคะแนนทั้งหมดเป็นไฟล์ CSV ภาษาไทย (UTF-8 BOM สำหรับ Excel)
   */
  exportToCSV() {
    const records = this.getAllLocalRecords();
    if (records.length === 0) {
      if (window.UI) {
        window.UI.showToast('ยังไม่มีประวัติคะแนนที่บันทึกไว้ในเครื่อง', 'warning', 'ไม่มีข้อมูลคะแนน');
      } else {
        alert('ยังไม่มีประวัติคะแนนที่บันทึกไว้ในเครื่อง');
      }
      return;
    }

    const headers = [
      'วันเวลา',
      'รหัสนักเรียน',
      'ชื่อ-นามสกุล',
      'ชั้น/ห้อง',
      'เลขที่',
      'ด่าน/โหมด',
      'คะแนนที่ได้',
      'ดาว (Stars)',
      'เวลาที่ใช้ (วินาที)',
      'ข้อที่ถูก',
      'ข้อทั้งหมด'
    ];

    const rows = records.map(r => [
      `"${r.timestamp}"`,
      `"${r.studentId || '-'}"`,
      `"${r.studentName}"`,
      `"${r.studentClass}"`,
      `"${r.studentNo}"`,
      `"${r.levelTitle}"`,
      r.score,
      r.stars,
      r.timeSpent,
      r.correctCount,
      r.totalQuestions
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\r\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `รายงานคะแนน_ExcelQuest_ม5_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (window.UI) {
      window.UI.showToast('ดาวน์โหลดรายงานคะแนน CSV ภาษาไทยเรียบร้อยแล้ว', 'success', '📥 ส่งออก CSV สำเร็จ');
    }
  },

  async clearLocalRecords() {
    let confirmed = false;
    if (window.UI) {
      confirmed = await window.UI.confirm('คุณต้องการลบประวัติคะแนนทั้งหมดในเครื่องนี้ใช่หรือไม่?', {
        title: '🗑️ ลบประวัติคะแนน',
        confirmText: 'ลบประวัติทั้งหมด',
        cancelText: 'ยกเลิก',
        icon: '⚠️'
      });
    } else {
      confirmed = confirm('คุณต้องการลบประวัติคะแนนทั้งหมดในเครื่องนี้ใช่หรือไม่?');
    }

    if (confirmed) {
      localStorage.removeItem(this.STORAGE_KEY_RECORDS);
      localStorage.removeItem(this.STORAGE_KEY_ERROR_LOGS);
      if (window.UI) window.UI.showToast('ลบประวัติคะแนนเรียบร้อยแล้ว', 'info', 'ลบข้อมูลสำเร็จ');
      return true;
    }
    return false;
  }
};

window.SheetsManager = SheetsManager;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SheetsManager;
}
