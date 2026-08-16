/**
 * Main Application & Game Loop Controller for Anime RPG & Dungeon Master Suite
 */

const App = {
  state: {
    mode: 'campaign', // 'campaign' | 'timeattack'
    currentStageId: 1,
    currentQuestionIndex: 0,
    score: 0,
    combo: 0,
    stars: 0,
    startTime: null,
    timeSpent: 0,
    formulaLog: [],

    // Hero RPG Stats
    hero: {
      name: '',
      level: 1,
      exp: 0,
      hp: 100,
      maxHp: 100,
      shield: 3,
      title: 'จอมเวทฝึกหัด',
      manaPotions: 2,
      scrolls: 2
    },

    // Boss RPG Stats
    boss: {
      name: 'Slimey',
      title: 'สไลม์ข้อมูล',
      avatar: '🟢',
      hp: 400,
      maxHp: 400,
      dialogue: ''
    },

    // Progress
    progress: {
      1: { unlocked: true, stars: 0, completed: false },
      2: { unlocked: false, stars: 0, completed: false },
      3: { unlocked: false, stars: 0, completed: false },
      4: { unlocked: false, stars: 0, completed: false }
    },

    // Time Attack
    timeAttackQuestions: [],
    timeAttackIndex: 0,
    timeAttackScore: 0,
    timeAttackTimer: null,
    timeAttackRemaining: 60,

    // Leaderboard
    currentClassFilter: 'all'
  },

  init() {
    this._loadProgress();
    this._loadHeroData();
    this._bindEvents();
    this._renderSpellbook();
    this._updateCertificateVisibility();

    // ดึงคะแนนและการตั้งค่าล่าสุดจาก Google Sheet ในพื้นหลัง
    if (window.SheetsManager) {
      window.SheetsManager.fetchCloudRecords().catch(() => {});
    }

    const profile = window.SheetsManager.getCurrentProfile();
    if (profile && profile.name && profile.studentId) {
      this.state.hero.name = profile.name;
      window.UI.updateProfileDisplay(profile, this.state.hero);
      this._updateQuestMap();
      window.UI.switchView('home');
    } else {
      window.UI.switchView('login');
    }
  },

  _loadProgress() {
    try {
      const saved = localStorage.getItem('excel_game_progress');
      if (saved) {
        this.state.progress = { ...this.state.progress, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn('Error loading progress:', e);
    }
  },

  _saveProgress() {
    localStorage.setItem('excel_game_progress', JSON.stringify(this.state.progress));
  },

  _loadHeroData() {
    try {
      const charDef = window.Characters?.SpreadsheetMagician;
      if (charDef) {
        this.state.hero.avatarUrl = charDef.avatarUrl;
        if (!this.state.hero.title) this.state.hero.title = charDef.title;
      }
      const saved = localStorage.getItem('excel_game_hero');
      if (saved) {
        this.state.hero = { ...this.state.hero, ...JSON.parse(saved) };
      }
      if (charDef && !this.state.hero.avatarUrl) {
        this.state.hero.avatarUrl = charDef.avatarUrl;
      }
    } catch (e) {
      console.warn('Error loading hero:', e);
    }
  },

  _saveHeroData() {
    localStorage.setItem('excel_game_hero', JSON.stringify(this.state.hero));
  },

  _updateQuestMap() {
    const levels = window.LevelManager.getLevels();
    window.UI.renderQuestMap(
      levels,
      this.state.progress,
      (stageId) => this.startStage(stageId)
    );
  },

  /**
   * วาดคัมภีร์มหาเวท (Spellbook) จากข้อมูล FORMULA_CHEAT_SHEET
   */
  _renderSpellbook() {
    const container = document.getElementById('cheatSheetList');
    if (!container || !window.FORMULA_CHEAT_SHEET) return;

    container.innerHTML = '';
    window.FORMULA_CHEAT_SHEET.forEach(spell => {
      const card = document.createElement('div');
      card.className = 'cheat-card';
      card.innerHTML = `
        <div class="cheat-card-header">
          <span class="cheat-fn-name">${spell.element} =${spell.name}()</span>
        </div>
        <div class="cheat-syntax">${spell.syntax}</div>
        <div class="cheat-desc">
          <p>${spell.description}</p>
          <p style="margin-top: 0.35rem; color: #4ade80; font-family: var(--font-mono); font-size: 0.82rem;">ตัวอย่าง: ${spell.example}</p>
          <p style="margin-top: 0.25rem; color: #f59e0b; font-size: 0.8rem;">💡 ${spell.tip}</p>
        </div>
      `;
      container.appendChild(card);
    });
  },

  startStage(stageId) {
    const levels = window.LevelManager.getLevels();
    const level = levels.find(l => l.id === stageId);
    if (!level) return;

    this.state.mode = 'campaign';
    this.state.currentStageId = stageId;
    this.state.currentQuestionIndex = 0;
    this.state.score = 0;
    this.state.combo = 0;
    this.state.formulaLog = [];
    this.state.startTime = Date.now();

    // Reset Hero battle stats
    this.state.hero.hp = this.state.hero.maxHp;
    this.state.hero.shield = 3;
    this.state.hero.manaPotions = 2;
    this.state.hero.scrolls = 2;

    // Set Boss battle stats
    if (level.boss) {
      this.state.boss = {
        name: level.boss.name,
        title: level.boss.title,
        avatar: level.boss.avatar,
        hp: level.boss.maxHp,
        maxHp: level.boss.maxHp,
        dialogue: level.boss.dialogue
      };
    }

    window.UI.switchView('gameplay');
    this._loadCurrentQuestion();
  },

  _loadCurrentQuestion() {
    const levels = window.LevelManager.getLevels();
    const level = levels.find(l => l.id === this.state.currentStageId);
    if (!level) return;

    const q = level.questions[this.state.currentQuestionIndex];
    if (!q) {
      this._finishStage();
      return;
    }

    const isExamMode = window.LevelManager.getDungeonMode() === 'exam';

    // อัปเดต HUD
    const hudTitle = document.getElementById('hudStageTitle');
    const hudProgress = document.getElementById('hudStageProgress');
    const hudScore = document.getElementById('hudScore');
    const hudCombo = document.getElementById('hudCombo');

    if (hudTitle) hudTitle.textContent = `${level.title} ${isExamMode ? '⚔️ [โหมดสอบเก็บคะแนน]' : ''}`;
    if (hudProgress) hudProgress.textContent = `ข้อที่ ${this.state.currentQuestionIndex + 1}/${level.questions.length}`;
    if (hudScore) hudScore.textContent = this.state.score;
    if (hudCombo) hudCombo.textContent = `x${Math.max(1, this.state.combo)}`;

    // อัปเดต Battle Stage
    window.UI.updateBattleStage(this.state.hero, this.state.boss);

    // อัปเดตคำถาม
    const qTag = document.getElementById('qTag');
    const qText = document.getElementById('qText');
    const cellNameBox = document.getElementById('cellNameBox');
    const formulaInput = document.getElementById('formulaInput');

    if (qTag) qTag.textContent = q.title;
    if (qText) qText.innerHTML = `${q.description}`;
    if (cellNameBox) cellNameBox.textContent = q.targetCell;
    if (formulaInput) {
      formulaInput.value = '=';
      formulaInput.focus();
    }

    // อัปเดตขวดโพชั่น
    const countScroll = document.getElementById('countScroll');
    const countMana = document.getElementById('countMana');
    if (countScroll) countScroll.textContent = this.state.hero.scrolls;
    if (countMana) countMana.textContent = this.state.hero.manaPotions;

    window.UI.hideFeedback();

    window.UI.renderSpreadsheet(q.table, q.targetCell, (cellRef) => {
      this._appendFormulaText(cellRef);
    });

    window.UI.renderFormulaBlocks(q.blocks, (token) => {
      this._appendFormulaText(token);
    }, isExamMode);

    window.UI.renderSidebarHint(q.hint, this.state.boss.dialogue);
    window.UI.highlightCellRange(formulaInput ? formulaInput.value : '');
  },

  _appendFormulaText(text) {
    const input = document.getElementById('formulaInput');
    if (!input) return;

    const cur = input.value;
    if (text === '=') {
      if (!cur.startsWith('=')) input.value = '=' + cur;
    } else {
      input.value = cur + text;
    }
    input.focus();
    window.UI.highlightCellRange(input.value);
  },

  /**
   * ล้างสูตรในช่องพิมพ์ทั้งหมด (Reset to '=')
   */
  clearFormulaInput() {
    const input = document.getElementById('formulaInput');
    if (!input) return;
    input.value = '=';
    input.focus();
    window.UI.highlightCellRange('');
    if (window.SoundEngine) window.SoundEngine.playClick();
  },

  /**
   * ลบตัวอักษรหรือโทเค็นล่าสุดในช่องสูตร (Backspace)
   */
  backspaceFormulaInput() {
    const input = document.getElementById('formulaInput');
    if (!input) return;
    const cur = input.value;
    if (cur.length > 1) {
      input.value = cur.slice(0, -1);
    } else {
      input.value = '=';
    }
    input.focus();
    window.UI.highlightCellRange(input.value);
    if (window.SoundEngine) window.SoundEngine.playClick();
  },

  /**
   * ตรวจคำตอบและร่ายเวทใส่บอส
   */
  submitAnswer() {
    const input = document.getElementById('formulaInput');
    if (!input) return;

    const userFormula = input.value.trim();
    const levels = window.LevelManager.getLevels();
    const level = levels.find(l => l.id === this.state.currentStageId);
    if (!level) return;

    const q = level.questions[this.state.currentQuestionIndex];
    if (!q) return;

    const result = window.FormulaEngine.validateAnswer(
      userFormula,
      q.expectedFormulas,
      q.table
    );

    this.state.formulaLog.push({
      questionId: q.id,
      userFormula: userFormula,
      isCorrect: result.isCorrect,
      result: result.userResult
    });

    if (result.isCorrect) {
      // ตอบถูก!
      this.state.combo++;
      const isCrit = this.state.combo >= 2;
      const damage = Math.round(this.state.boss.maxHp / level.questions.length);
      this.state.boss.hp = Math.max(0, this.state.boss.hp - damage);

      const gainedScore = (100 * Math.min(this.state.combo, 4)) + (isCrit ? 50 : 0);
      this.state.score += gainedScore;

      // เพิ่ม EXP ตัวละคร
      this._gainHeroExp(50);

      // Trigger Hero Spell-casting Glow & Sparkle
      window.UI.triggerHeroCastAnimation();

      if (window.SoundEngine) {
        if (this.state.combo > 1) {
          window.SoundEngine.playCombo(this.state.combo);
        } else {
          window.SoundEngine.playCorrect();
        }
      }

      // Visual Damage to Boss
      window.UI.spawnDamageNumber('boss', damage, isCrit);
      window.UI.updateBattleStage(this.state.hero, this.state.boss);

      const targetCellEl = document.getElementById(`cell_${q.targetCell.toUpperCase()}`);
      if (targetCellEl) {
        targetCellEl.textContent = result.userResult;
        targetCellEl.style.backgroundColor = '#15803d';
        targetCellEl.style.color = '#ffffff';
      }

      window.UI.showFeedback(true, `สูตรให้ผลลัพธ์: <strong>${result.userResult}</strong> (โจมตีบอส -${damage} DMG | +${gainedScore} คะแนน)`);

      setTimeout(() => {
        this.state.currentQuestionIndex++;
        this._loadCurrentQuestion();
      }, 1200);

    } else {
      // ตอบผิด
      this.state.combo = 0;
      if (window.SoundEngine) window.SoundEngine.playWrong();

      // บันทึกข้อผิดพลาดสำหรับครู
      window.SheetsManager.logFormulaMistake(q.formulaType, userFormula, result.error);

      // Shield of Syntax Absorption
      if (this.state.hero.shield > 0) {
        this.state.hero.shield--;
        window.UI.showFeedback(false, `🛡️ เกราะไวยากรณ์ช่วยบล็อกดาเมจ! (เหลือเกราะ ${this.state.hero.shield}/3) จุดที่ต้องแก้: ${result.error || 'สูตรไม่ถูกต้อง'}`);
      } else {
        // เสีย HP
        const heroDmg = 25;
        this.state.hero.hp = Math.max(0, this.state.hero.hp - heroDmg);
        window.UI.spawnDamageNumber('hero', heroDmg, false);
        window.UI.showFeedback(false, `❌ บอสโจมตีสวนกลับ! (-${heroDmg} HP) ${result.error || 'กรุณาตรวจสอบโครงสร้างสูตร'}`);
      }

      window.UI.updateBattleStage(this.state.hero, this.state.boss);

      const formulaBar = document.querySelector('.formula-bar-container');
      if (formulaBar) {
        formulaBar.classList.add('shake-effect');
        setTimeout(() => formulaBar.classList.remove('shake-effect'), 400);
      }

      // ตรวจสอบว่าพลังชีวิตหมดลงหรือไม่ (Game Over / Defeat)
      if (this.state.hero.hp <= 0) {
        setTimeout(() => {
          this._handleHeroDefeat(level.boss || { name: 'บอสประจำด่าน' });
        }, 600);
      }
    }
  },

  _handleHeroDefeat(boss) {
    if (window.SoundEngine) window.SoundEngine.playWrong();
    
    const defeatBossText = document.getElementById('defeatBossText');
    if (defeatBossText) {
      defeatBossText.textContent = `คุณพ่ายแพ้ต่อการโจมตีของ ${boss.name} (${boss.title || 'บอสประจำด่าน'})`;
    }

    window.UI.showModal('defeat');
  },

  _gainHeroExp(amount) {
    this.state.hero.exp += amount;
    const expNeeded = this.state.hero.level * 100;
    if (this.state.hero.exp >= expNeeded) {
      this.state.hero.level++;
      this.state.hero.exp -= expNeeded;
      this.state.hero.maxHp += 20;
      this.state.hero.hp = this.state.hero.maxHp;

      if (this.state.hero.level === 2) this.state.hero.title = 'นักพยากรณ์ข้อมูล';
      if (this.state.hero.level === 3) this.state.hero.title = 'ผู้พิพากษาตรรกะ';
      if (this.state.hero.level >= 4) this.state.hero.title = 'มหาจอมเวท Excel ม.5';

      this._saveHeroData();
      const profile = window.SheetsManager.getCurrentProfile();
      window.UI.updateProfileDisplay(profile, this.state.hero);
    }
  },

  /**
   * ใช้ไอเทมช่วยเหลือ (Potions / Scroll)
   */
  useMagicScroll() {
    if (this.state.hero.scrolls <= 0) {
      window.UI.showToast('คุณใช้ม้วนคัมภีร์ใบ้หมดแล้วในด่านนี้!', 'warning', 'คัมภีร์หมด');
      return;
    }
    const levels = window.LevelManager.getLevels();
    const level = levels.find(l => l.id === this.state.currentStageId);
    const q = level?.questions[this.state.currentQuestionIndex];
    if (!q) return;

    this.state.hero.scrolls--;
    document.getElementById('countScroll').textContent = this.state.hero.scrolls;
    if (window.SoundEngine) window.SoundEngine.playClick();

    window.UI.alert(`โครงสร้างสูตรที่แนะนำ: ${q.hint}\nตัวอย่างคำตอบ: ${q.expectedFormulas[0]}`, {
      title: '📜 ม้วนคัมภีร์ใบ้สูตรโบราณ',
      icon: '📜'
    });
  },

  useManaPotion() {
    if (this.state.hero.manaPotions <= 0) {
      window.UI.showToast('คุณใช้ยาฟื้นฟูหมดแล้วในด่านนี้!', 'warning', 'ยาฟื้นฟูหมด');
      return;
    }
    this.state.hero.manaPotions--;
    this.state.hero.hp = Math.min(this.state.hero.maxHp, this.state.hero.hp + 50);
    this.state.hero.shield = 3;

    document.getElementById('countMana').textContent = this.state.hero.manaPotions;
    window.UI.updateBattleStage(this.state.hero, this.state.boss);
    if (window.SoundEngine) window.SoundEngine.playCorrect();

    window.UI.showToast('ฟื้นฟู HP +50 และเติมเกราะไวยากรณ์เต็ม 3 ชั้น!', 'success', '🧪 ดื่มยาฟื้นฟู');
    window.UI.showFeedback(true, '🧪 ฟื้นฟู HP +50 และเติมเกราะไวยากรณ์เต็ม 3 ชั้น!');
  },

  async _finishStage() {
    const levels = window.LevelManager.getLevels();
    const level = levels.find(l => l.id === this.state.currentStageId);
    const totalQ = level.questions.length;
    const correctQ = this.state.formulaLog.filter(f => f.isCorrect).length;
    const timeSpentSec = Math.round((Date.now() - this.state.startTime) / 1000);

    let stars = 1;
    if (correctQ === totalQ && timeSpentSec <= 150) {
      stars = 3;
    } else if (correctQ >= totalQ - 1) {
      stars = 2;
    }

    this.state.progress[level.id] = {
      unlocked: true,
      stars: Math.max(this.state.progress[level.id]?.stars || 0, stars),
      completed: true
    };

    if (this.state.progress[level.id + 1]) {
      this.state.progress[level.id + 1].unlocked = true;
    }
    this._saveProgress();
    this._updateQuestMap();
    this._updateCertificateVisibility();

    if (window.SoundEngine) window.SoundEngine.playVictory();
    window.UI.triggerConfetti();

    const syncStatusEl = document.getElementById('victorySheetStatus');
    if (syncStatusEl) syncStatusEl.textContent = '⏳ กำลังบันทึกคะแนนเข้า Google Sheet...';

    const submitResult = await window.SheetsManager.submitScore({
      levelId: level.id,
      levelTitle: level.title,
      score: this.state.score,
      stars: stars,
      timeSpent: timeSpentSec,
      correctCount: correctQ,
      totalQuestions: totalQ,
      formulaLog: this.state.formulaLog
    });

    if (syncStatusEl) {
      syncStatusEl.textContent = submitResult.sheetSynced 
        ? '✅ บันทึกคะแนนลง Google Sheet เรียบร้อยแล้ว' 
        : '💾 บันทึกคะแนนในเครื่องเรียบร้อย';
    }

    const victoryTitle = document.getElementById('victoryTitle');
    const victoryStars = document.getElementById('victoryStars');
    const victoryScore = document.getElementById('victoryScore');
    const victoryTime = document.getElementById('victoryTime');
    const btnNextStage = document.getElementById('btnNextStage');
    const btnVictoryCert = document.getElementById('btnVictoryCert');

    if (victoryTitle) victoryTitle.textContent = `ปราบ ${level.boss?.name || level.title} สำเร็จ!`;
    if (victoryScore) victoryScore.textContent = this.state.score;
    if (victoryTime) victoryTime.textContent = `${timeSpentSec}s`;

    // ถ้าผ่านด่าน 4 หรือผ่านครบทุกด่าน ให้แสดงปุ่มรับเกียรติบัตร
    const allStagesCleared = this._isAllStagesCompleted();
    if (btnVictoryCert) {
      btnVictoryCert.style.display = (level.id === 4 || allStagesCleared) ? 'inline-flex' : 'none';
    }
    if (btnNextStage) {
      btnNextStage.style.display = (level.id < 4) ? 'inline-flex' : 'none';
    }

    if (victoryStars) {
      let sHtml = '';
      for (let i = 1; i <= 3; i++) {
        sHtml += `<span class="${i <= stars ? 'star-earned star-pop' : ''}">★</span>`;
      }
      victoryStars.innerHTML = sHtml;
    }

    window.UI.showModal('victory');
  },

  _isAllStagesCompleted() {
    return [1, 2, 3, 4].every(id => this.state.progress[id]?.completed === true);
  },

  _updateCertificateVisibility() {
    const isCompleted = this._isAllStagesCompleted();
    const certMenuItem = document.getElementById('menuItemCert');
    if (certMenuItem) {
      certMenuItem.style.display = isCompleted ? 'flex' : 'none';
    }
    const certNavBtn = document.getElementById('btnOpenCert');
    if (certNavBtn) {
      certNavBtn.style.display = isCompleted ? 'inline-flex' : 'none';
    }
  },

  _populateLeaderboardClassFilter() {
    const select = document.getElementById('selectLeaderboardClass');
    if (!select) return;
    const records = window.SheetsManager.getAllLocalRecords();
    const classes = new Set();
    records.forEach(r => {
      if (r.studentClass && r.studentClass.trim()) {
        classes.add(r.studentClass.trim());
      }
    });

    const currentVal = this.state.currentClassFilter || 'all';
    let html = '<option value="all">ทุกห้องเรียน</option>';
    Array.from(classes).sort().forEach(cls => {
      html += `<option value="${cls}" ${cls === currentVal ? 'selected' : ''}>${cls}</option>`;
    });
    select.innerHTML = html;
  },

  // openCertificateModal() ถูกนิยามด้านล่าง (L878+) — ลบตัวซ้ำนี้ออกเพื่อป้องกันความสับสน

  /**
   * เปิดห้องควบคุมเจ้าของดันเจี้ยน (ต้องใส่ PIN)
   */
  openDungeonMasterRoom() {
    const inputPin = document.getElementById('inputMasterPinPrompt');
    if (inputPin) inputPin.value = '';
    window.UI.showModal('teacherPin');
  },

  verifyDungeonMasterPin(enteredPin) {
    const correctPin = window.LevelManager.getMasterPin();
    if (enteredPin === correctPin) {
      window.UI.hideModal('teacherPin');
      this._loadDungeonMasterDashboard();
      window.UI.showModal('teacher');
      window.UI.showToast('ยินดีต้อนรับสู่ห้องควบคุมเจ้าของดันเจี้ยน', 'success', '👑 ปลดล็อกสำเร็จ');
    } else {
      window.UI.showToast('รหัส PIN ไม่ถูกต้อง! กรุณาลองใหม่อีกครั้ง', 'error', '❌ ปลดล็อกไม่สำเร็จ');
    }
  },

  _loadDungeonMasterDashboard() {
    const analytics = window.SheetsManager.getAnalyticsSummary();
    window.UI.renderTeacherAnalytics(analytics);

    const levels = window.LevelManager.getLevels();
    window.UI.renderQuestionEditor(levels, 
      (stageId, q) => {
        // Open Edit Modal
        const titleEl = document.getElementById('modalAddQuestionTitle');
        if (titleEl) titleEl.textContent = `✏️ แก้ไขข้อสอบ: ${q.title}`;
        const editIdInput = document.getElementById('inputEditQuestionId');
        if (editIdInput) editIdInput.value = q.id;
        const stageSelect = document.getElementById('selectAddStage');
        if (stageSelect) {
          stageSelect.value = stageId;
          stageSelect.disabled = true;
        }
        const typeSelect = document.getElementById('selectAddFormulaType');
        if (typeSelect) typeSelect.value = q.formulaType || q.type || 'AVERAGE';
        const titleInput = document.getElementById('inputAddTitle');
        if (titleInput) titleInput.value = q.title.replace(/^ข้อที่\s*\d+\/\d+:\s*/i, '').replace(/^ข้อที่\s*\d+:\s*/i, '').trim();
        const descInput = document.getElementById('inputAddDesc');
        if (descInput) descInput.value = q.description || '';
        const cellInput = document.getElementById('inputAddTargetCell');
        if (cellInput) cellInput.value = q.targetCell || '';
        const expectedInput = document.getElementById('inputAddExpected');
        if (expectedInput) expectedInput.value = (q.expectedFormulas || []).join(', ');
        const hintInput = document.getElementById('inputAddHint');
        if (hintInput) hintInput.value = q.hint || '';
        window.UI.showModal('addQuestion');
      }, 
      (stageId, qId) => {
        window.LevelManager.deleteQuestion(stageId, qId);
        if (window.SheetsManager) {
          window.SheetsManager.saveCloudQuestions();
        }
        this._loadDungeonMasterDashboard();
        this._updateQuestMap();
      }
    );

    // Sync Webhook URL Input
    const inputUrl = document.getElementById('inputTeacherUrl');
    if (inputUrl) inputUrl.value = window.SheetsManager.getWebhookUrl();

    // Sync Teacher Name Input
    const inputTeacherName = document.getElementById('inputTeacherNameConfig');
    if (inputTeacherName) inputTeacherName.value = window.LevelManager.getTeacherName();

    // Sync Mode Toggle
    const currentMode = window.LevelManager.getDungeonMode();
    document.querySelectorAll('.mode-toggle-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-mode') === currentMode);
    });
  },

  /**
   * เชื่อมต่อ Event Listeners
   */
  _bindEvents() {
    // Navigation & Buttons
    document.getElementById('logoBtn')?.addEventListener('click', () => {
      clearInterval(this.state.timeAttackTimer);
      window.UI.switchView('home');
    });

    document.getElementById('btnStartHero')?.addEventListener('click', () => this.startStage(1));
    document.getElementById('cardTimeAttack')?.addEventListener('click', () => this.startTimeAttack());

    // Master Sound Toggle
    document.getElementById('btnToggleMasterAudio')?.addEventListener('click', () => {
      const isAudioOn = window.SoundEngine.toggleMasterAudio();
      const btn = document.getElementById('btnToggleMasterAudio');
      if (btn) {
        btn.textContent = isAudioOn ? '🔊' : '🔇';
        btn.style.borderColor = isAudioOn ? '#22c55e' : '';
      }
    });

    // Tools Dropdown Menu
    const btnNavMenu = document.getElementById('btnNavMenu');
    const navDropdownMenu = document.getElementById('navDropdownMenu');
    btnNavMenu?.addEventListener('click', (e) => {
      e.stopPropagation();
      navDropdownMenu?.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
      if (!btnNavMenu?.contains(e.target) && !navDropdownMenu?.contains(e.target)) {
        navDropdownMenu?.classList.remove('show');
      }
    });

    document.getElementById('menuItemSpellbook')?.addEventListener('click', () => {
      navDropdownMenu?.classList.remove('show');
      window.UI.showModal('spellbook');
    });

    document.getElementById('menuItemLeaderboard')?.addEventListener('click', () => {
      navDropdownMenu?.classList.remove('show');
      const records = window.SheetsManager.getLeaderboard(this.state.currentClassFilter);
      window.UI.renderLeaderboard(records, this.state.currentClassFilter);
      window.UI.showModal('leaderboard');
    });

    document.getElementById('menuItemCert')?.addEventListener('click', () => {
      navDropdownMenu?.classList.remove('show');
      this.openCertificateModal();
    });

    // Gameplay HUD Exit / Back
    document.getElementById('btnGameplayBack')?.addEventListener('click', () => {
      clearInterval(this.state.timeAttackTimer);
      window.UI.switchView('home');
    });

    // Login Portal Role Tabs
    document.getElementById('tabLoginStudent')?.addEventListener('click', () => {
      document.getElementById('tabLoginStudent')?.classList.add('active');
      document.getElementById('tabLoginTeacher')?.classList.remove('active');
      document.getElementById('paneLoginStudent')?.classList.add('active');
      document.getElementById('paneLoginTeacher')?.classList.remove('active');
    });

    document.getElementById('tabLoginTeacher')?.addEventListener('click', () => {
      document.getElementById('tabLoginTeacher')?.classList.add('active');
      document.getElementById('tabLoginStudent')?.classList.remove('active');
      document.getElementById('paneLoginTeacher')?.classList.add('active');
      document.getElementById('paneLoginStudent')?.classList.remove('active');
    });

    // Student Login from Portal
    document.getElementById('formStudentPortalLogin')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const sId = document.getElementById('inputPortalStudentId').value.trim();
      const name = document.getElementById('inputPortalStudentName').value.trim();
      const sClass = document.getElementById('inputPortalStudentClass').value.trim();
      const sNo = document.getElementById('inputPortalStudentNo').value.trim();

      if (!sId || !name) {
        window.UI.showToast('กรุณากรอกรหัสประจำตัวนักเรียนและชื่อ-นามสกุล', 'warning', 'กรอกข้อมูลไม่ครบ');
        return;
      }

      const profile = { studentId: sId, name, studentClass: sClass, studentNo: sNo };
      window.SheetsManager.saveCurrentProfile(profile);
      this.state.hero.name = name;
      this._saveHeroData();
      window.UI.updateProfileDisplay(profile, this.state.hero);
      this._updateQuestMap();
      this._updateCertificateVisibility();
      window.UI.switchView('home');
      window.UI.showToast(`ยินดีต้อนรับจอมเวท ${name} เข้าสู่ Excel Quest!`, 'success', 'เข้าสู่เกม');
      if (window.SoundEngine) window.SoundEngine.playCorrect();
    });

    // Teacher Login from Portal
    document.getElementById('formTeacherPortalLogin')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const pin = document.getElementById('inputPortalTeacherPin').value.trim();
      const correctPin = window.LevelManager.getMasterPin();
      if (pin === correctPin) {
        window.UI.switchView('home');
        this._loadDungeonMasterDashboard();
        window.UI.showModal('teacher');
        window.UI.showToast('ยินดีต้อนรับสู่ห้องควบคุมเจ้าของดันเจี้ยน', 'success', '👑 ปลดล็อกสำเร็จ');
        document.getElementById('inputPortalTeacherPin').value = '';
      } else {
        window.UI.showToast('รหัส PIN ไม่ถูกต้อง! กรุณาลองใหม่อีกครั้ง', 'error', '❌ เข้าสู่ระบบไม่สำเร็จ');
      }
    });

    // Logout / Switch Student Button (Reset on Logout)
    document.getElementById('btnLogoutStudent')?.addEventListener('click', async () => {
      const confirmed = await window.UI.confirm(
        'คุณต้องการออกจากระบบ / สลับผู้เล่นใช่หรือไม่?\n(ความคืบหน้าด่านจะถูกรีเซ็ตเพื่อเริ่มใหม่สำหรับนักเรียนคนต่อไป)',
        {
          title: '🚪 สลับผู้เล่นคนถัดไป',
          confirmText: 'สลับผู้เล่น',
          cancelText: 'เล่นต่อ',
          icon: '🚪'
        }
      );

      if (confirmed) {
        clearInterval(this.state.timeAttackTimer);
        window.SheetsManager.clearCurrentProfile();

        // รีเซ็ตความคืบหน้ากลับสู่ด่าน 1
        this.state.progress = {
          1: { unlocked: true, stars: 0, completed: false },
          2: { unlocked: false, stars: 0, completed: false },
          3: { unlocked: false, stars: 0, completed: false },
          4: { unlocked: false, stars: 0, completed: false }
        };
        localStorage.removeItem('excel_game_progress');

        // รีเซ็ตฮีโร่กลับสู่ Lv.1 จอมเวทฝึกหัด 🌱
        this.state.hero = {
          name: '',
          level: 1,
          exp: 0,
          hp: 100,
          maxHp: 100,
          shield: 3,
          title: 'จอมเวทฝึกหัด',
          manaPotions: 2,
          scrolls: 2
        };
        localStorage.removeItem('excel_game_hero');

        this._updateCertificateVisibility();
        this._updateQuestMap();

        const elId = document.getElementById('inputPortalStudentId');
        const elName = document.getElementById('inputPortalStudentName');
        const elClass = document.getElementById('inputPortalStudentClass');
        const elNo = document.getElementById('inputPortalStudentNo');
        if (elId) elId.value = '';
        if (elName) elName.value = '';
        if (elClass) elClass.value = '';
        if (elNo) elNo.value = '';

        window.UI.switchView('login');
        window.UI.showToast('ออกจากระบบและรีเซ็ตข้อมูลด่านเรียบร้อยแล้ว', 'info', 'สลับผู้เล่น');
      }
    });

    // Profile Modal
    document.getElementById('btnOpenProfile')?.addEventListener('click', () => {
      const profile = window.SheetsManager.getCurrentProfile();
      document.getElementById('inputStudentId').value = profile.studentId || '';
      document.getElementById('inputStudentName').value = profile.name || '';
      document.getElementById('inputStudentClass').value = profile.studentClass || '';
      document.getElementById('inputStudentNo').value = profile.studentNo || '';
      window.UI.showModal('profile');
    });

    document.getElementById('formProfile')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const sId = document.getElementById('inputStudentId').value.trim();
      const name = document.getElementById('inputStudentName').value.trim();
      const sClass = document.getElementById('inputStudentClass').value.trim();
      const sNo = document.getElementById('inputStudentNo').value.trim();

      if (!name) {
        window.UI.showToast('กรุณากรอกชื่อ-นามสกุลนักเรียน', 'warning', 'กรอกข้อมูลไม่ครบ');
        return;
      }
      const profile = { studentId: sId, name, studentClass: sClass, studentNo: sNo };
      window.SheetsManager.saveCurrentProfile(profile);
      this.state.hero.name = name;
      this._saveHeroData();
      window.UI.updateProfileDisplay(profile, this.state.hero);
      window.UI.hideModal('profile');
      window.UI.showToast('บันทึกข้อมูลตัวละครเรียบร้อยแล้ว', 'success', 'บันทึกสำเร็จ');
    });

    // Master Spellbook & Modals
    document.getElementById('btnOpenSpellbook')?.addEventListener('click', () => window.UI.showModal('spellbook'));
    
    const openLeaderboardFn = async () => {
      this._populateLeaderboardClassFilter();
      let records = window.SheetsManager.getLeaderboard(this.state.currentClassFilter);
      window.UI.renderLeaderboard(records, this.state.currentClassFilter);
      window.UI.showModal('leaderboard');

      // ดึงคะแนนสดจาก Google Sheet แบบอัตโนมัติในพื้นหลัง
      try {
        await window.SheetsManager.fetchCloudRecords();
        this._populateLeaderboardClassFilter();
        records = window.SheetsManager.getLeaderboard(this.state.currentClassFilter);
        window.UI.renderLeaderboard(records, this.state.currentClassFilter);
      } catch (e) {
        // Fallback to local cache silently
      }
    };

    document.getElementById('btnOpenLeaderboard')?.addEventListener('click', openLeaderboardFn);
    document.getElementById('menuItemLeaderboard')?.addEventListener('click', () => {
      const dropdown = document.getElementById('navDropdownMenu');
      if (dropdown) dropdown.classList.remove('active');
      openLeaderboardFn();
    });

    document.getElementById('btnSyncLeaderboard')?.addEventListener('click', async () => {
      const btn = document.getElementById('btnSyncLeaderboard');
      if (btn) btn.textContent = '⏳ กำลังซิงค์...';
      try {
        await window.SheetsManager.fetchCloudRecords();
        this._populateLeaderboardClassFilter();
        const records = window.SheetsManager.getLeaderboard(this.state.currentClassFilter);
        window.UI.renderLeaderboard(records, this.state.currentClassFilter);
        window.UI.showToast('ซิงค์คะแนนล่าสุดจาก Google Sheet สำเร็จแล้ว', 'success', '🔄 ซิงค์คะแนนสด');
      } catch (err) {
        window.UI.showToast('ใช้ข้อมูลแคชในเครื่อง', 'info', 'ซิงค์ข้อมูล');
      } finally {
        if (btn) btn.textContent = '🔄 ซิงค์คะแนนสด';
      }
    });

    document.getElementById('selectLeaderboardClass')?.addEventListener('change', (e) => {
      this.state.currentClassFilter = e.target.value;
      const records = window.SheetsManager.getLeaderboard(this.state.currentClassFilter);
      window.UI.renderLeaderboard(records, this.state.currentClassFilter);
    });

    // Dungeon Master Access Button
    document.getElementById('btnOpenTeacher')?.addEventListener('click', () => this.openDungeonMasterRoom());

    document.getElementById('formTeacherPin')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const pin = document.getElementById('inputMasterPinPrompt').value.trim();
      this.verifyDungeonMasterPin(pin);
    });

    // Dungeon Master Tabs
    document.querySelectorAll('.dm-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.dm-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.dm-tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        const targetTab = btn.getAttribute('data-tab');
        document.getElementById(`tabContent_${targetTab}`)?.classList.add('active');
      });
    });

    // Mode Toggle (Adventure vs Exam)
    document.querySelectorAll('.mode-toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-mode');
        window.LevelManager.setDungeonMode(mode);
        if (window.SheetsManager) {
          window.SheetsManager.saveCloudSettings({ dungeonMode: mode });
        }
        document.querySelectorAll('.mode-toggle-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        window.UI.showToast(
          `เปลี่ยนการเล่นเป็น: ${mode === 'exam' ? '⚔️ โหมดสอบเก็บคะแนนจริงจัง' : '🌿 โหมดผจญภัยฝึกฝน'}`,
          'info',
          '🎛️ ตั้งค่าโหมดดันเจี้ยน'
        );
      });
    });

    // Change Master PIN
    document.getElementById('btnChangeMasterPin')?.addEventListener('click', async () => {
      const newPin = await window.UI.prompt('กรุณาตั้งรหัส PIN 4 หลักใหม่สำหรับเจ้าของดันเจี้ยน:', {
        title: '🔑 เปลี่ยนรหัส PIN เจ้าของดันเจี้ยน',
        inputType: 'password',
        placeholder: 'กรอกรหัส PIN อย่างน้อย 4 หลัก',
        confirmText: 'บันทึก PIN ใหม่',
        icon: '🔑'
      });

      if (newPin && newPin.trim().length >= 4) {
        const pinVal = newPin.trim();
        window.LevelManager.setMasterPin(pinVal);
        if (window.SheetsManager) {
          window.SheetsManager.saveCloudSettings({ masterPin: pinVal });
        }
        window.UI.showToast('เปลี่ยนรหัส PIN และซิงค์ลง Google Sheet เรียบร้อยแล้ว!', 'success', '🔑 เปลี่ยน PIN สำเร็จ');
      } else if (newPin !== null) {
        window.UI.showToast('รหัส PIN ต้องมีอย่างน้อย 4 หลัก', 'error', 'ตั้งค่าไม่สำเร็จ');
      }
    });

    // Add Custom Question Modal Trigger
    document.getElementById('btnOpenAddQuestionModal')?.addEventListener('click', () => {
      const titleEl = document.getElementById('modalAddQuestionTitle');
      if (titleEl) titleEl.textContent = '➕ เสกโจทย์ข้อสอบใหม่เข้าสู่ดันเจี้ยน';
      const editIdInput = document.getElementById('inputEditQuestionId');
      if (editIdInput) editIdInput.value = '';
      const stageSelect = document.getElementById('selectAddStage');
      if (stageSelect) stageSelect.disabled = false;
      document.getElementById('formAddQuestion')?.reset();
      window.UI.showModal('addQuestion');
    });

    // Sync Questions with Google Sheet
    document.getElementById('btnSyncQuestionsCloud')?.addEventListener('click', async () => {
      const btn = document.getElementById('btnSyncQuestionsCloud');
      if (btn) btn.textContent = '⏳ กำลังซิงค์...';
      try {
        if (window.SheetsManager) {
          await window.SheetsManager.saveCloudQuestions();
          await window.SheetsManager.fetchCloudRecords();
        }
        this._loadDungeonMasterDashboard();
        this._updateQuestMap();
        window.UI.showToast('ซิงค์คลังข้อสอบกับ Google Sheet เรียบร้อยแล้ว!', 'success', '🔄 ซิงค์โจทย์สำเร็จ');
      } catch (err) {
        window.UI.showToast('เกิดข้อผิดพลาดในการซิงค์โจทย์', 'error', 'ซิงค์ไม่สำเร็จ');
      } finally {
        if (btn) btn.textContent = '🔄 ซิงค์โจทย์กับ Sheet';
      }
    });

    document.getElementById('formAddQuestion')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const stageId = parseInt(document.getElementById('selectAddStage').value, 10);
      const title = document.getElementById('inputAddTitle').value.trim();
      const desc = document.getElementById('inputAddDesc').value.trim();
      const targetCell = document.getElementById('inputAddTargetCell').value.trim().toUpperCase();
      const formulaType = document.getElementById('selectAddFormulaType').value;
      const expected = document.getElementById('inputAddExpected').value.trim();
      const hint = document.getElementById('inputAddHint').value.trim();
      const editId = document.getElementById('inputEditQuestionId')?.value;

      if (editId) {
        // แก้ไขข้อสอบเดิม
        window.LevelManager.updateQuestion(stageId, editId, {
          title: title,
          description: desc,
          targetCell: targetCell,
          formulaType: formulaType,
          expectedFormulas: expected.split(',').map(s => s.trim()),
          hint: hint,
          targetCol: targetCell.charAt(0),
          targetRow: parseInt(targetCell.substring(1), 10) || 6
        });
        if (window.SheetsManager) {
          window.SheetsManager.saveCloudQuestions();
        }
        window.UI.hideModal('addQuestion');
        this._loadDungeonMasterDashboard();
        this._updateQuestMap();
        window.UI.showToast(`แก้ไขข้อสอบ "${title}" เรียบร้อยแล้ว`, 'success', '✏️ แก้ไขสำเร็จ');
      } else {
        // เพิ่มข้อสอบใหม่
        const newQ = {
          id: `${stageId}-${Date.now()}`,
          targetCell: targetCell,
          title: title,
          description: desc,
          hint: hint,
          formulaType: formulaType,
          blocks: ["=", formulaType, "(", "C2:C6", ")", "B2:B6", "50", ","],
          expectedFormulas: expected.split(',').map(s => s.trim()),
          table: {
            columns: ["A", "B", "C"],
            headers: ["A", "B", "C"],
            grid: [
              { row: 1, A: "รหัส", B: "รายการ", C: "ค่าข้อมูล" },
              { row: 2, A: "01", B: "รายการ 1", C: 45 },
              { row: 3, A: "02", B: "รายการ 2", C: 70 },
              { row: 4, A: "03", B: "รายการ 3", C: 85 },
              { row: 5, A: "04", B: "รายการ 4", C: 60 },
              { row: 6, A: "ผลสรุป", B: "คำตอบ:", C: "" }
            ]
          },
          targetCol: targetCell.charAt(0),
          targetRow: parseInt(targetCell.substring(1), 10) || 6,
          explain: `เฉลยคำตอบสำหรับ ${title}`
        };

        window.LevelManager.addCustomQuestion(stageId, newQ);
        if (window.SheetsManager) {
          window.SheetsManager.saveCloudQuestions();
        }
        window.UI.hideModal('addQuestion');
        this._loadDungeonMasterDashboard();
        this._updateQuestMap();
        window.UI.showToast(`เพิ่มข้อสอบ "${title}" เข้าสู่ดันเจี้ยนเรียบร้อยแล้ว`, 'success', '➕ เสกโจทย์สำเร็จ');
      }
    });

    document.getElementById('btnResetDefaultQuestions')?.addEventListener('click', async () => {
      const confirmed = await window.UI.confirm(
        'คุณต้องการรีเซ็ตโจทย์ทั้งหมดกลับเป็นค่าเริ่มต้นใช่หรือไม่?\n(ข้อสอบที่คุณครูเพิ่มไว้จะถูกล้างออก)',
        {
          title: '🔄 ยืนยันการรีเซ็ตข้อสอบ',
          confirmText: 'รีเซ็ตเป็นค่าเริ่มต้น',
          cancelText: 'ยกเลิก',
          icon: '⚠️'
        }
      );

      if (confirmed) {
        window.LevelManager.resetToDefaults();
        if (window.SheetsManager) {
          window.SheetsManager.saveCloudQuestions();
        }
        this._loadDungeonMasterDashboard();
        this._updateQuestMap();
        window.UI.showToast('รีเซ็ตโจทย์กลับเป็นค่าเริ่มต้นเรียบร้อยแล้ว', 'success', '🔄 รีเซ็ตสำเร็จ');
      }
    });

    // Copy Google Apps Script Button
    document.getElementById('btnCopyGas')?.addEventListener('click', () => {
      const codeText = document.getElementById('gasCodePreview')?.textContent || '';
      navigator.clipboard.writeText(codeText).then(() => {
        window.UI.showToast('คัดลอกโค้ด Google Apps Script เรียบร้อยแล้ว!', 'success', '📋 คัดลอกสำเร็จ');
      });
    });

    // Save Sheet URL
    document.getElementById('formTeacher')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const url = document.getElementById('inputTeacherUrl').value.trim();
      window.SheetsManager.setWebhookUrl(url);
      window.UI.showToast('บันทึก URL เชื่อมต่อ Google Sheet เรียบร้อยแล้ว!', 'success', '💾 บันทึกสำเร็จ');
    });

    // Save Teacher Name for Certificate
    document.getElementById('btnSaveTeacherName')?.addEventListener('click', () => {
      const name = document.getElementById('inputTeacherNameConfig')?.value.trim();
      if (name) {
        window.LevelManager.setTeacherName(name);
        if (window.SheetsManager) {
          window.SheetsManager.saveCloudSettings({ teacherName: name });
        }
        window.UI.showToast(`บันทึกชื่อครูผู้สอน "${name}" และซิงค์ขึ้น Google Sheet เรียบร้อยแล้ว`, 'success', '👨‍🏫 บันทึกชื่อครูสำเร็จ');
      } else {
        window.UI.showToast('กรุณาระบุชื่อ-นามสกุลครูผู้สอน', 'warning', 'ข้อมูลไม่ครบ');
      }
    });

    // Export CSV
    document.getElementById('btnExportCSV')?.addEventListener('click', () => window.SheetsManager.exportToCSV());

    // Potions Click
    document.getElementById('btnUseScroll')?.addEventListener('click', () => this.useMagicScroll());
    document.getElementById('btnUseMana')?.addEventListener('click', () => this.useManaPotion());

    // Formula Submit, Clear, and Backspace
    document.getElementById('btnSubmitFormula')?.addEventListener('click', () => {
      if (this.state.mode === 'timeattack') {
        this.submitTimeAttackAnswer();
      } else {
        this.submitAnswer();
      }
    });

    document.getElementById('btnClearFormula')?.addEventListener('click', () => this.clearFormulaInput());
    document.getElementById('btnBlockClear')?.addEventListener('click', () => this.clearFormulaInput());
    document.getElementById('btnBlockBackspace')?.addEventListener('click', () => this.backspaceFormulaInput());

    // Hint Toggle Button
    document.getElementById('btnToggleHint')?.addEventListener('click', () => {
      const reveal = document.getElementById('hintContentReveal');
      const btn = document.getElementById('btnToggleHint');
      if (!reveal || !btn) return;
      const isHidden = reveal.style.display === 'none';
      if (isHidden) {
        reveal.style.display = 'block';
        btn.innerHTML = '🙈 ซ่อนคำใบ้';
      } else {
        reveal.style.display = 'none';
        btn.innerHTML = '👁️ แตะเพื่อดูคำใบ้';
      }
      if (window.SoundEngine) window.SoundEngine.playClick();
    });

    const formulaInput = document.getElementById('formulaInput');
    if (formulaInput) {
      formulaInput.addEventListener('input', (e) => window.UI.highlightCellRange(e.target.value));
      formulaInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (this.state.mode === 'timeattack') {
            this.submitTimeAttackAnswer();
          } else {
            this.submitAnswer();
          }
        }
      });
    }

    // Victory Next Stage & Home
    document.getElementById('btnNextStage')?.addEventListener('click', () => {
      window.UI.hideModal('victory');
      if (this.state.mode === 'campaign' && this.state.currentStageId < 4) {
        this.startStage(this.state.currentStageId + 1);
      } else {
        window.UI.switchView('home');
      }
    });

    document.getElementById('btnVictoryHome')?.addEventListener('click', () => {
      window.UI.hideModal('victory');
      window.UI.switchView('home');
    });

    document.getElementById('btnVictoryCert')?.addEventListener('click', () => {
      window.UI.hideModal('victory');
      this.openCertificateModal();
    });

    // Defeat Retry & Home
    document.getElementById('btnRetryStage')?.addEventListener('click', () => {
      window.UI.hideModal('defeat');
      this.startStage(this.state.currentStageId);
    });

    document.getElementById('btnDefeatHome')?.addEventListener('click', () => {
      window.UI.hideModal('defeat');
      window.UI.switchView('home');
    });

    // Certificate
    document.getElementById('btnOpenCert')?.addEventListener('click', () => this.openCertificateModal());
    document.getElementById('btnDownloadCert')?.addEventListener('click', () => {
      const profile = window.SheetsManager.getCurrentProfile();
      window.UI.downloadCertificate(profile.name);
    });

    // Close Modals
    document.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal-overlay');
        if (modal) modal.classList.remove('active');
      });
    });

    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.remove('active');
      });
    });
  },

  openCertificateModal() {
    const profile = window.SheetsManager.getCurrentProfile();
    let totalScore = 0;
    let totalStars = 0;

    Object.values(this.state.progress).forEach(p => {
      totalStars += (p.stars || 0);
    });

    const records = window.SheetsManager.getAllLocalRecords();
    records.forEach(r => {
      totalScore += (r.score || 0);
    });

    const isPerfect = totalStars >= 12;
    const teacherName = window.LevelManager ? window.LevelManager.getTeacherName() : 'ครูผู้สอนวิชาเทคโนโลยี (วิทยาการคำนวณ)';

    window.UI.generateCertificate(
      profile.name || 'จอมเวทฝึกหัด',
      profile.studentClass || 'ม.5',
      totalScore,
      totalStars,
      isPerfect,
      profile.studentId || '',
      teacherName
    );

    window.UI.showModal('certificate');
  },

  // Time attack implementation
  startTimeAttack() {
    this.state.mode = 'timeattack';
    this.state.timeAttackQuestions = [...window.TIME_ATTACK_POOL].sort(() => 0.5 - Math.random());
    this.state.timeAttackIndex = 0;
    this.state.timeAttackScore = 0;
    this.state.timeAttackRemaining = 60;
    this.state.combo = 0;
    this.state.startTime = Date.now();

    window.UI.switchView('gameplay');

    // ล้างตาราง spreadsheet เก่าที่ค้างจากด่านก่อนหน้า
    const spreadsheetWrapper = document.getElementById('spreadsheetWrapper');
    if (spreadsheetWrapper) spreadsheetWrapper.innerHTML = '<p style="text-align: center; color: #94a3b8; padding: 2rem;">⚡ โหมด Time Attack: พิมพ์สูตรตอบตามโจทย์ด้านบน</p>';

    this._loadTimeAttackQuestion();

    clearInterval(this.state.timeAttackTimer);
    this.state.timeAttackTimer = setInterval(() => {
      this.state.timeAttackRemaining--;
      const hudProgress = document.getElementById('hudStageProgress');
      if (hudProgress) hudProgress.textContent = `⏱️ เวลาที่เหลือ: ${this.state.timeAttackRemaining} วินาที`;

      if (this.state.timeAttackRemaining <= 5 && this.state.timeAttackRemaining > 0) {
        if (window.SoundEngine) window.SoundEngine.playTick();
      }

      if (this.state.timeAttackRemaining <= 0) {
        clearInterval(this.state.timeAttackTimer);
        this._finishTimeAttack();
      }
    }, 1000);
  },

  _loadTimeAttackQuestion() {
    const q = this.state.timeAttackQuestions[this.state.timeAttackIndex];
    if (!q) {
      clearInterval(this.state.timeAttackTimer);
      this._finishTimeAttack();
      return;
    }

    const hudTitle = document.getElementById('hudStageTitle');
    const hudScore = document.getElementById('hudScore');
    const hudCombo = document.getElementById('hudCombo');

    if (hudTitle) hudTitle.textContent = '⚡ Time Attack : ศึกประลองความเร็ว 60s';
    if (hudScore) hudScore.textContent = this.state.timeAttackScore;
    if (hudCombo) hudCombo.textContent = `x${Math.max(1, this.state.combo)}`;

    const qTag = document.getElementById('qTag');
    const qText = document.getElementById('qText');
    const cellNameBox = document.getElementById('cellNameBox');
    const formulaInput = document.getElementById('formulaInput');

    if (qTag) qTag.textContent = `โจทย์ข้อที่ ${this.state.timeAttackIndex + 1}`;
    if (qText) qText.innerHTML = q.question;
    if (cellNameBox) cellNameBox.textContent = 'fx';
    if (formulaInput) {
      formulaInput.value = '=';
      formulaInput.focus();
    }

    window.UI.hideFeedback();
    window.UI.renderFormulaBlocks(q.blocks, (token) => this._appendFormulaText(token));
    window.UI.renderSidebarHint(q.hint);
  },

  submitTimeAttackAnswer() {
    const input = document.getElementById('formulaInput');
    if (!input) return;

    const userFormula = input.value.trim().replace(/\s+/g, '').toUpperCase();
    const q = this.state.timeAttackQuestions[this.state.timeAttackIndex];
    if (!q) return;

    const isMatch = q.expected.some(exp => exp.replace(/\s+/g, '').toUpperCase() === userFormula);

    if (isMatch) {
      this.state.combo++;
      this.state.timeAttackScore += 150 * Math.min(this.state.combo, 4);
      if (window.SoundEngine) window.SoundEngine.playCorrect();
      window.UI.showFeedback(true, 'ถูกต้อง! ได้รับคะแนนความเร็ว');

      this.state.timeAttackIndex++;
      setTimeout(() => this._loadTimeAttackQuestion(), 600);
    } else {
      this.state.combo = 0;
      if (window.SoundEngine) window.SoundEngine.playWrong();
      window.UI.showFeedback(false, 'ยังไม่ถูกต้อง ลองพิมพ์ใหม่อีกครั้ง');
    }
  },

  async _finishTimeAttack() {
    if (window.SoundEngine) window.SoundEngine.playVictory();
    window.UI.triggerConfetti();

    await window.SheetsManager.submitScore({
      levelId: 99,
      levelTitle: 'Time Attack (จับเวลา 60s)',
      score: this.state.timeAttackScore,
      stars: 3,
      timeSpent: 60,
      correctCount: this.state.timeAttackIndex,
      totalQuestions: this.state.timeAttackQuestions.length
    });

    const victoryTitle = document.getElementById('victoryTitle');
    const victoryScore = document.getElementById('victoryScore');
    const victoryTime = document.getElementById('victoryTime');

    if (victoryTitle) victoryTitle.textContent = 'หมดเวลา! สรุปคะแนน Time Attack';
    if (victoryScore) victoryScore.textContent = this.state.timeAttackScore;
    if (victoryTime) victoryTime.textContent = '60s';

    window.UI.showModal('victory');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

window.App = App;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = App;
}
