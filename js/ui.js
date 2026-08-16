/**
 * UI Controller & DOM Management for Anime RPG & Dungeon Master Suite
 */

const UI = {
  views: {
    login: document.getElementById('viewLogin'),
    home: document.getElementById('viewHome'),
    gameplay: document.getElementById('viewGameplay'),
  },
  modals: {
    profile: document.getElementById('modalProfile'),
    cheatSheet: document.getElementById('modalSpellbook'),
    teacher: document.getElementById('modalTeacher'),
    teacherPin: document.getElementById('modalTeacherPin'),
    victory: document.getElementById('modalVictory'),
    defeat: document.getElementById('modalDefeat'),
    certificate: document.getElementById('modalCertificate'),
    leaderboard: document.getElementById('modalLeaderboard'),
    spellbook: document.getElementById('modalSpellbook'),
    addQuestion: document.getElementById('modalAddQuestion'),
    customDialog: document.getElementById('modalCustomDialog')
  },

  switchView(viewName) {
    Object.keys(this.views).forEach(key => {
      if (this.views[key]) {
        this.views[key].classList.toggle('active', key === viewName);
      }
    });

    // ซ่อน Top bar เมื่ออยู่ที่หน้า Login Portal เพื่อความสะอาดตา
    const header = document.querySelector('.app-header');
    if (header) {
      header.style.display = (viewName === 'login') ? 'none' : 'flex';
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  showModal(modalName) {
    const modal = this.modals[modalName];
    if (modal) {
      modal.classList.add('active');
    }
  },

  hideModal(modalName) {
    const modal = this.modals[modalName];
    if (modal) {
      modal.classList.remove('active');
    }
  },

  hideAllModals() {
    Object.values(this.modals).forEach(m => {
      if (m) m.classList.remove('active');
    });
  },

  updateProfileDisplay(profile, heroStats) {
    const nameEl = document.getElementById('topStudentName');
    const classEl = document.getElementById('topStudentClass');
    const avatarEl = document.getElementById('topStudentAvatar');

    const heroLevel = heroStats?.level || 1;
    const heroTitle = heroStats?.title || 'จอมเวทฝึกหัด';

    if (profile && profile.name) {
      if (nameEl) nameEl.textContent = `${profile.name} (Lv.${heroLevel})`;
      if (classEl) classEl.textContent = `[${profile.studentId || 'ID'}] ${profile.studentClass || 'ม.5'} • ${heroTitle}`;
      if (avatarEl) avatarEl.textContent = heroLevel >= 4 ? '🧙‍♂️' : (heroLevel >= 2 ? '🧙' : '🌱');
    } else {
      if (nameEl) nameEl.textContent = 'เข้าสู่ระบบนักเรียน';
      if (classEl) classEl.textContent = 'มัธยมศึกษาปีที่ 5';
      if (avatarEl) avatarEl.textContent = '👤';
    }
  },

  renderQuestMap(levels, progressData, onSelectStage) {
    const grid = document.getElementById('questGrid');
    if (!grid) return;

    grid.innerHTML = '';

    levels.forEach(level => {
      const stageProgress = progressData[level.id] || { unlocked: level.id === 1, stars: 0, completed: false };
      const isLocked = !stageProgress.unlocked;

      const card = document.createElement('div');
      card.className = `stage-card ${isLocked ? 'locked' : ''} ${level.id === 4 ? 'boss-glow' : ''}`;

      let starsHtml = '';
      for (let s = 1; s <= 3; s++) {
        starsHtml += `<span class="${s <= stageProgress.stars ? 'star-earned' : ''}">★</span>`;
      }

      card.innerHTML = `
        <div>
          <div class="stage-header">
            <div class="stage-icon">${level.boss ? level.boss.avatar : level.icon}</div>
            <span class="stage-badge">${level.badge}</span>
          </div>
          <h3 class="stage-title">${level.title}</h3>
          <p class="stage-desc">${level.subtitle}</p>
          <div style="font-size: 0.78rem; color: #f87171; font-weight: 600; margin-bottom: 0.5rem;">
            👾 บอส: ${level.boss ? level.boss.name : 'มอนสเตอร์ข้อมูล'}
          </div>
        </div>
        <div class="stage-footer">
          <div class="star-rating">${starsHtml}</div>
          <div class="stage-status-btn">
            ${isLocked ? '🔒 ปลดล็อกก่อนหน้า' : (stageProgress.completed ? '⚔️ สู้บอสอีกครั้ง' : '▶ เริ่มท้าดวล')}
          </div>
        </div>
      `;

      if (!isLocked) {
        card.addEventListener('click', () => {
          if (window.SoundEngine) window.SoundEngine.playClick();
          onSelectStage(level.id);
        });
      }

      grid.appendChild(card);
    });
  },

  /**
   * อัปเดตเวทีต่อสู้ (Battle Arena)
   */
  updateBattleStage(heroStats, bossStats) {
    // Hero Stats
    const heroName = document.getElementById('heroCombatantName');
    const heroLevel = document.getElementById('heroLevelBadge');
    const heroHpBar = document.getElementById('heroHpBar');
    const heroHpText = document.getElementById('heroHpText');
    const heroShieldBar = document.getElementById('heroShieldBar');
    const heroShieldText = document.getElementById('heroShieldText');
    const heroAvatar = document.getElementById('heroAvatarIcon');

    const charDef = window.Characters?.SpreadsheetMagician;
    const heroDisplayName = heroStats.name || charDef?.name || 'Spreadsheet Magician';

    if (heroName) heroName.textContent = heroDisplayName;
    if (heroLevel) heroLevel.textContent = `Lv.${heroStats.level}`;
    if (heroHpBar) heroHpBar.style.width = `${Math.max(0, (heroStats.hp / heroStats.maxHp) * 100)}%`;
    if (heroHpText) heroHpText.textContent = `${heroStats.hp}/${heroStats.maxHp}`;
    if (heroShieldBar) heroShieldBar.style.width = `${(heroStats.shield / 3) * 100}%`;
    if (heroShieldText) heroShieldText.textContent = `Shield ${heroStats.shield}/3`;

    if (heroAvatar) {
      const avatarSrc = heroStats.avatarUrl || charDef?.avatarUrl;
      if (avatarSrc) {
        heroAvatar.classList.add('has-image');
        heroAvatar.innerHTML = `<img src="${avatarSrc}" alt="${heroDisplayName}" class="hero-avatar-img" />`;
      } else {
        heroAvatar.classList.remove('has-image');
        heroAvatar.textContent = heroStats.level >= 4 ? '🧙‍♂️' : (heroStats.level >= 2 ? '🧙' : '🌱');
      }
    }

    // Boss Stats
    const bossName = document.getElementById('bossCombatantName');
    const bossTitle = document.getElementById('bossTypeBadge');
    const bossHpBar = document.getElementById('bossHpBar');
    const bossHpText = document.getElementById('bossHpText');
    const bossAvatar = document.getElementById('bossAvatarIcon');

    if (bossName) bossName.textContent = bossStats.name;
    if (bossTitle) bossTitle.textContent = bossStats.title || 'STAGE BOSS';
    if (bossHpBar) bossHpBar.style.width = `${Math.max(0, (bossStats.hp / bossStats.maxHp) * 100)}%`;
    if (bossHpText) bossHpText.textContent = `${bossStats.hp}/${bossStats.maxHp}`;
    if (bossAvatar) bossAvatar.textContent = bossStats.avatar || '👾';
  },

  /**
   * แสดงตัวเลข Damage และแอนิเมชันร่ายเวท
   */
  spawnDamageNumber(targetSide, amount, isCrit = false) {
    const arena = document.querySelector('.battle-stage-container');
    if (!arena) return;

    const el = document.createElement('div');
    el.className = `damage-number ${isCrit ? 'crit' : 'hit'} ${targetSide === 'hero' ? 'hero-dmg' : ''}`;
    el.textContent = isCrit ? `💥 CRITICAL -${amount}!` : `-${amount}`;

    if (targetSide === 'boss') {
      el.style.right = '20%';
      el.style.top = '30%';
    } else {
      el.style.left = '20%';
      el.style.top = '30%';
    }

    arena.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 1000);

    // Spell Cast Flash
    const flash = document.createElement('div');
    flash.className = 'spell-cast-flash';
    arena.appendChild(flash);
    setTimeout(() => {
      if (flash.parentNode) flash.parentNode.removeChild(flash);
    }, 500);
  },

  renderSpreadsheet(tableData, targetCell, onCellClick) {
    const container = document.getElementById('spreadsheetWrapper');
    if (!container || !tableData) return;

    let html = '<table class="excel-grid-table">';
    html += '<thead><tr><th class="row-num-cell">#</th>';
    tableData.columns.forEach(col => {
      html += `<th>${col}</th>`;
    });
    html += '</tr></thead><tbody>';

    tableData.grid.forEach((rowObj, rowIndex) => {
      const rowNum = rowObj.row || (rowIndex + 1);
      html += `<tr><td class="row-num-cell">${rowNum}</td>`;

      tableData.columns.forEach(col => {
        const cellId = `${col}${rowNum}`;
        const isTarget = cellId.toUpperCase() === (targetCell || '').toUpperCase();
        const rawVal = rowObj[col] !== undefined ? rowObj[col] : '';
        const isNum = typeof rawVal === 'number' || (!isNaN(rawVal) && rawVal !== '' && rowIndex > 0);
        const isHeaderRow = rowIndex === 0;

        let cellClass = '';
        if (isHeaderRow) cellClass += ' header-cell';
        if (isTarget) cellClass += ' target-cell';
        if (isNum && !isHeaderRow) cellClass += ' data-number';

        html += `<td id="cell_${cellId}" class="${cellClass}" data-cell="${cellId}">
          ${rawVal}
        </td>`;
      });

      html += '</tr>';
    });

    html += '</tbody></table>';
    container.innerHTML = html;

    container.querySelectorAll('td[data-cell]').forEach(td => {
      td.addEventListener('click', () => {
        const cellRef = td.getAttribute('data-cell');
        if (onCellClick) onCellClick(cellRef);
      });
    });
  },

  highlightCellRange(formulaText) {
    document.querySelectorAll('.excel-grid-table td.range-highlight').forEach(td => {
      td.classList.remove('range-highlight');
    });

    if (!formulaText) return;

    const rangeMatches = formulaText.match(/([A-Z]+\$?[0-9]+(?::[A-Z]+\$?[0-9]+)?)/gi);
    if (!rangeMatches) return;

    rangeMatches.forEach(ref => {
      const cleanRef = ref.replace(/\$/g, '').toUpperCase();
      if (cleanRef.includes(':')) {
        const [start, end] = cleanRef.split(':');
        const startMatch = start.match(/^([A-Z]+)(\d+)$/);
        const endMatch = end.match(/^([A-Z]+)(\d+)$/);
        if (startMatch && endMatch) {
          const startCol = startMatch[1].charCodeAt(0);
          const endCol = endMatch[1].charCodeAt(0);
          const startRow = parseInt(startMatch[2], 10);
          const endRow = parseInt(endMatch[2], 10);

          const minCol = Math.min(startCol, endCol);
          const maxCol = Math.max(startCol, endCol);
          const minRow = Math.min(startRow, endRow);
          const maxRow = Math.max(startRow, endRow);

          for (let r = minRow; r <= maxRow; r++) {
            for (let c = minCol; c <= maxCol; c++) {
              const cellId = `cell_${String.fromCharCode(c)}${r}`;
              const cellEl = document.getElementById(cellId);
              if (cellEl && !cellEl.classList.contains('target-cell')) {
                cellEl.classList.add('range-highlight');
              }
            }
          }
        }
      } else {
        const cellEl = document.getElementById(`cell_${cleanRef}`);
        if (cellEl && !cellEl.classList.contains('target-cell')) {
          cellEl.classList.add('range-highlight');
        }
      }
    });
  },

  renderFormulaBlocks(blocks, onBlockClick, isExamMode = false) {
    const panel = document.querySelector('.block-builder-panel');
    const container = document.getElementById('formulaBlocksContainer');
    if (!container || !panel) return;

    if (isExamMode) {
      panel.style.display = 'none';
      return;
    } else {
      panel.style.display = 'block';
    }

    container.innerHTML = '';
    (blocks || []).forEach(token => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'formula-block';

      if (['IF', 'AVERAGE', 'MEDIAN', 'MODE', 'MODE.SNGL', 'MAX', 'MIN'].includes(token)) {
        btn.classList.add('fn-block');
      } else if (['=', '>', '<', '>=', '<=', ',', '(', ')'].includes(token)) {
        btn.classList.add('op-block');
      }

      btn.textContent = token;
      btn.addEventListener('click', () => {
        if (window.SoundEngine) window.SoundEngine.playClick();
        onBlockClick(token);
      });

      container.appendChild(btn);
    });
  },

  renderSidebarHint(hintText, bossDialogue) {
    const hintEl = document.getElementById('sidebarHint');
    const bossTalkEl = document.getElementById('bossDialogueText');
    const revealEl = document.getElementById('hintContentReveal');
    const btnToggle = document.getElementById('btnToggleHint');

    if (hintEl) hintEl.textContent = hintText || 'พิมพ์สูตรใน Formula Bar ด้านบนเพื่อคำนวณผลลัพธ์';
    if (bossTalkEl && bossDialogue) bossTalkEl.textContent = `"${bossDialogue}"`;

    // รีเซ็ตให้ซ่อนคำใบ้ไว้ก่อนเสมอเมื่อเริ่มข้อใหม่
    if (revealEl) revealEl.style.display = 'none';
    if (btnToggle) btnToggle.innerHTML = '👁️ แตะเพื่อดูคำใบ้';
  },

  showFeedback(isCorrect, message) {
    const fb = document.getElementById('gameFeedback');
    if (!fb) return;

    fb.className = `feedback-msg show ${isCorrect ? 'correct' : 'wrong'}`;
    fb.innerHTML = `<strong>${isCorrect ? '✅ ร่ายเวทสำเร็จ!' : '❌ เกราะไวยากรณ์เตือน'}</strong> ${message}`;
  },

  hideFeedback() {
    const fb = document.getElementById('gameFeedback');
    if (fb) {
      fb.className = 'feedback-msg';
      fb.textContent = '';
    }
  },

  /**
   * วาดหอเกียรติยศ (Hall of Fame)
   */
  renderLeaderboard(records, currentClassFilter) {
    const container = document.getElementById('leaderboardList');
    if (!container) return;

    if (!records || records.length === 0) {
      container.innerHTML = '<p style="text-align: center; color: #94a3b8; padding: 2rem;">ยังไม่มีสถิตินักเรียนในห้องนี้</p>';
      return;
    }

    let html = `
      <table class="leaderboard-table">
        <thead>
          <tr>
            <th style="width: 50px;">อันดับ</th>
            <th>ชื่อ - นามสกุล</th>
            <th>ห้อง/เลขที่</th>
            <th style="text-align: right;">คะแนนรวม</th>
            <th style="text-align: center;">ดาวสะสม</th>
            <th style="text-align: right;">เวลารวม</th>
          </tr>
        </thead>
        <tbody>
    `;

    records.forEach((s, idx) => {
      const rank = idx + 1;
      let rankBadge = `${rank}`;
      if (rank === 1) rankBadge = '🥇';
      if (rank === 2) rankBadge = '🥈';
      if (rank === 3) rankBadge = '🥉';

      const formattedScore = Number(s.totalScore).toLocaleString();
      const starsDisplay = s.stars > 5 ? `${s.stars} ⭐` : '★'.repeat(s.stars || 0);

      html += `
        <tr>
          <td><span class="rank-badge top-${rank}">${rankBadge}</span></td>
          <td style="font-weight: 700; color: #ffffff;">
            ${s.name}
            ${s.stagesCleared ? `<span style="font-size: 0.72rem; color: #4ade80; margin-left: 4px; font-weight: normal;">(ผ่าน ${s.stagesCleared} ด่าน)</span>` : ''}
          </td>
          <td>${s.studentClass || '-'} / เลขที่ ${s.studentNo || '-'}</td>
          <td style="text-align: right; font-family: var(--font-mono); font-weight: 800; color: #38bdf8; font-size: 0.95rem;">${formattedScore}</td>
          <td style="text-align: center; color: #fbbf24; font-weight: 700;">${starsDisplay}</td>
          <td style="text-align: right; font-family: var(--font-mono); color: #94a3b8;">${s.timeSpent}s</td>
        </tr>
      `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
  },

  /**
   * วาดแดชบอร์ดสถิติสำหรับครูผู้สอน (Dungeon Master Analytics)
   */
  renderTeacherAnalytics(analyticsData) {
    const totalAttemptsEl = document.getElementById('analyticsTotalAttempts');
    const avgScoreEl = document.getElementById('analyticsAvgScore');
    const perfectClearsEl = document.getElementById('analyticsPerfectClears');

    if (totalAttemptsEl) totalAttemptsEl.textContent = analyticsData.totalAttempts;
    if (avgScoreEl) avgScoreEl.textContent = analyticsData.avgScore;
    if (perfectClearsEl) perfectClearsEl.textContent = analyticsData.perfectClears;

    // Formula Accuracy Bars
    const formulaContainer = document.getElementById('formulaMasteryList');
    if (formulaContainer) {
      formulaContainer.innerHTML = '';
      Object.keys(analyticsData.formulaAccuracy).forEach(fn => {
        const rate = analyticsData.formulaAccuracy[fn];
        const item = document.createElement('div');
        item.className = 'formula-mastery-item';
        item.innerHTML = `
          <div class="formula-mastery-header">
            <span class="name">=${fn}()</span>
            <span class="rate">${rate}% ความแม่นยำ</span>
          </div>
          <div class="bar-wrapper">
            <div class="bar-fill" style="width: ${rate}%; background: ${rate >= 75 ? '#22c55e' : (rate >= 50 ? '#f59e0b' : '#ef4444')};"></div>
          </div>
        `;
        formulaContainer.appendChild(item);
      });
    }

    // Common Pitfalls
    const pitfallsList = document.getElementById('pitfallsList');
    if (pitfallsList) {
      pitfallsList.innerHTML = '';
      Object.keys(analyticsData.pitfallCounts).forEach(pit => {
        const count = analyticsData.pitfallCounts[pit];
        const row = document.createElement('div');
        row.className = 'pitfall-item';
        row.innerHTML = `
          <span>⚠️ ${pit}</span>
          <span style="font-weight: 700; color: #f87171;">${count} ครั้ง</span>
        `;
        pitfallsList.appendChild(row);
      });
    }

    // Student Submissions Matrix Table
    const matrixContainer = document.getElementById('studentMatrixTable');
    if (matrixContainer) {
      if (analyticsData.records.length === 0) {
        matrixContainer.innerHTML = '<p style="color: #94a3b8; text-align: center; padding: 1.5rem;">ยังไม่มีประวัติการส่งคะแนน</p>';
      } else {
        let html = `
          <table class="leaderboard-table" style="font-size: 0.8rem;">
            <thead>
              <tr>
                <th>วันเวลา</th>
                <th>ชื่อ-สกุล</th>
                <th>ห้อง/เลขที่</th>
                <th>ด่าน</th>
                <th>คะแนน</th>
                <th>ดาว</th>
              </tr>
            </thead>
            <tbody>
        `;
        analyticsData.records.slice(0, 15).forEach(r => {
          html += `
            <tr>
              <td>${r.timestamp}</td>
              <td style="font-weight: 600;">${r.studentName}</td>
              <td>${r.studentClass} / ${r.studentNo}</td>
              <td>${r.levelTitle}</td>
              <td style="color: #38bdf8; font-weight: 700;">${r.score}</td>
              <td style="color: #f59e0b;">${'★'.repeat(r.stars || 0)}</td>
            </tr>
          `;
        });
        html += '</tbody></table>';
        matrixContainer.innerHTML = html;
      }
    }
  },

  /**
   * วาดรายการโจทย์สำหรับคุณครูแก้ไข (Accordion & Compact Cards)
   */
  renderQuestionEditor(levels, onEditQuestion, onDeleteQuestion) {
    const container = document.getElementById('customQuestionsList');
    if (!container) return;

    container.innerHTML = '';
    levels.forEach((stage, sIdx) => {
      const group = document.createElement('div');
      group.className = `stage-accordion-group ${sIdx === 0 ? 'open' : ''}`;

      const header = document.createElement('div');
      header.className = 'stage-accordion-header';
      header.innerHTML = `
        <div class="stage-accordion-title">
          <span>🏰 ${stage.title}</span>
          <span class="stage-accordion-count">${stage.questions.length} ข้อ</span>
        </div>
        <span class="stage-accordion-arrow">▼</span>
      `;
      header.addEventListener('click', () => {
        group.classList.toggle('open');
      });

      const body = document.createElement('div');
      body.className = 'stage-accordion-body';

      if (stage.questions.length === 0) {
        body.innerHTML = '<p style="color: #94a3b8; font-size: 0.8rem; text-align: center; padding: 0.5rem;">ยังไม่มีข้อสอบในด่านนี้</p>';
      } else {
        stage.questions.forEach((q, idx) => {
          // Clean title from redundant "ข้อที่ X/Y: "
          const cleanTitle = q.title.replace(/^ข้อที่\s*\d+\/\d+:\s*/i, '').replace(/^ข้อที่\s*\d+:\s*/i, '').trim();
          
          // Format markdown **bold** into <strong>
          const formattedDesc = (q.description || '')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

          const formulasList = (q.expectedFormulas || []).map(f => `<span class="formula-answer-tag">${f}</span>`).join(' ');

          const card = document.createElement('div');
          card.className = 'custom-question-card';
          card.innerHTML = `
            <div class="custom-question-info">
              <div class="custom-question-header-row">
                <span class="custom-question-title">ข้อที่ ${idx + 1}: ${cleanTitle}</span>
                <span class="target-cell-badge" title="เซลล์เป้าหมาย">🎯 ${q.targetCell}</span>
              </div>
              <div class="custom-question-desc">${formattedDesc}</div>
              <div class="formula-answers-row">
                <span style="color: #94a3b8; font-size: 0.72rem;">เฉลย:</span>
                ${formulasList}
              </div>
            </div>
            <div class="custom-q-actions">
              <button type="button" class="btn-q-action edit" title="แก้ไขข้อสอบนี้" data-edit="${stage.id}_${q.id}">
                ✏️ แก้ไข
              </button>
              <button type="button" class="btn-q-action delete" title="ลบข้อสอบนี้" data-del="${stage.id}_${q.id}">
                🗑️ ลบ
              </button>
            </div>
          `;

          // Edit Handler
          card.querySelector('button[data-edit]').addEventListener('click', () => {
            if (onEditQuestion) onEditQuestion(stage.id, q);
          });

          // Delete Handler
          card.querySelector('button[data-del]').addEventListener('click', async () => {
            const ok = await this.confirm(`คุณต้องการลบข้อสอบ "${cleanTitle}" ออกจากดันเจี้ยนใช่หรือไม่?`, {
              title: '🗑️ ยืนยันการลบข้อสอบ',
              confirmText: 'ลบข้อสอบ',
              cancelText: 'ยกเลิก',
              icon: '🗑️'
            });
            if (ok) {
              onDeleteQuestion(stage.id, q.id);
              this.showToast(`ลบข้อสอบ "${cleanTitle}" เรียบร้อยแล้ว`, 'info', 'ลบข้อสอบ');
            }
          });

          body.appendChild(card);
        });
      }

      group.appendChild(header);
      group.appendChild(body);
      container.appendChild(group);
    });
  },

  triggerConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const pieces = [];
    const colors = ['#22c55e', '#38bdf8', '#fbbf24', '#f43f5e', '#a855f7', '#ffffff'];

    for (let i = 0; i < 140; i++) {
      pieces.push({
        x: canvas.width * 0.5 + (Math.random() - 0.5) * 250,
        y: canvas.height * 0.5,
        vx: (Math.random() - 0.5) * 16,
        vy: (Math.random() - 1.2) * 18,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rSpeed: (Math.random() - 0.5) * 10,
        opacity: 1
      });
    }

    let frame = 0;
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let activePieces = 0;

      pieces.forEach(p => {
        if (p.opacity > 0.01) {
          activePieces++;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.35;
          p.rotation += p.rSpeed;
          p.opacity -= 0.008;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.max(0, p.opacity);
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
      });

      frame++;
      if (activePieces > 0 && frame < 150) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    animate();
  },

  generateCertificate(studentName, studentClass, totalScore, totalStars, isPerfectMastery = false, studentId = '', teacherName = '') {
    const canvas = document.getElementById('certCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    canvas.width = 900;
    canvas.height = 600;

    // Dark Luxury Emerald/Gold Theme
    const bgGrad = ctx.createLinearGradient(0, 0, 900, 600);
    bgGrad.addColorStop(0, '#061a11');
    bgGrad.addColorStop(0.5, '#0b3320');
    bgGrad.addColorStop(1, '#04120c');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 900, 600);

    // Gold Double Border
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 6;
    ctx.strokeRect(25, 25, 850, 550);

    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.strokeRect(35, 35, 830, 530);

    // Corner Ornaments
    ctx.fillStyle = '#eab308';
    ctx.font = '24px Prompt';
    ctx.fillText('❖', 45, 60);
    ctx.fillText('❖', 835, 60);
    ctx.fillText('❖', 45, 545);
    ctx.fillText('❖', 835, 545);

    // Header Title
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 22px Prompt';
    ctx.fillText('เกียรติบัตรรับรองความเป็นเลิศด้านสเปรดชีต', 450, 95);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 36px Outfit, Prompt';
    ctx.fillText('EXCEL FORMULA MASTER : ม.5', 450, 145);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px Prompt';
    ctx.fillText('ขอมอบเกียรติบัตรฉบับนี้ไว้เพื่อแสดงว่า', 450, 195);

    // Student Name
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 36px Prompt';
    ctx.fillText(studentName || 'นักเรียนชั้นมัธยมศึกษาปีที่ 5', 450, 245);

    // Class Info & Student ID
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '20px Prompt';
    const idText = studentId ? `[รหัสประจำตัว: ${studentId}] ` : '';
    ctx.fillText(`${idText}ชั้นมัธยมศึกษาปีที่ ${studentClass || '5'} • โรงเรียนผู้พิทักษ์ข้อมูล`, 450, 285);

    // Achievement text
    ctx.fillStyle = '#ffffff';
    ctx.font = '18px Prompt';
    const achText = isPerfectMastery
      ? 'ได้ผ่านการทดสอบทบทวนและประยุกต์ใช้สูตร Microsoft Excel ระดับเกียรตินิยมสมบูรณ์แบบ'
      : 'ได้ผ่านการทดสอบทบทวนและประยุกต์ใช้สูตร Microsoft Excel ระดับมัธยมศึกษาปีที่ 5 ครบทั้ง 4 ด่าน';
    ctx.fillText(achText, 450, 335);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 16px "JetBrains Mono", Prompt';
    ctx.fillText('[ IF • AVERAGE • MEDIAN • MODE • MAX • MIN ]', 450, 370);

    // Stats
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 19px Prompt';
    const starStatus = isPerfectMastery ? '3 ดาวทุกด่าน (Perfect Mastery)' : 'ผ่านการทดสอบครบ 4 ด่าน';
    ctx.fillText(`คะแนนสะสม: ${totalScore} คะแนน  |  พิชิตสมบูรณ์: ${totalStars}/12 ⭐ (${starStatus})`, 450, 415);

    // Date (Bottom Left)
    const dateStr = new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px Prompt';
    ctx.fillText(`ออกให้ ณ วันที่ ${dateStr}`, 90, 505);
    ctx.font = '13px Prompt';
    ctx.fillStyle = '#64748b';
    ctx.fillText('โรงเรียนผู้พิทักษ์ข้อมูล • ฝ่ายวิชาการคอมพิวเตอร์', 90, 528);

    // Teacher Signature & Name (Bottom Right)
    const teacher = teacherName || (window.LevelManager ? window.LevelManager.getTeacherName() : 'ครูผู้สอนวิชาเทคโนโลยี (วิทยาการคำนวณ)');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '15px Prompt';
    ctx.fillText(`( ${teacher} )`, 610, 505);
    ctx.font = '13px Prompt';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('ครูผู้สอน / ผู้ประเมินผลการเรียนรู้', 610, 528);

    // Gold / Emerald Wax Seal Badge (Top Right of Bottom Section)
    ctx.beginPath();
    ctx.arc(800, 480, 40, 0, Math.PI * 2);
    ctx.fillStyle = isPerfectMastery ? 'rgba(234, 179, 8, 0.25)' : 'rgba(34, 197, 94, 0.25)';
    ctx.fill();
    ctx.strokeStyle = isPerfectMastery ? '#eab308' : '#22c55e';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = isPerfectMastery ? '#fbbf24' : '#4ade80';
    ctx.font = 'bold 11px Prompt';
    ctx.fillText(isPerfectMastery ? 'MASTER' : 'PASSED', 800, 475);
    ctx.fillText(isPerfectMastery ? 'CERTIFIED' : 'COMPLETE', 800, 493);
  },

  triggerHeroCastAnimation() {
    const heroAvatar = document.getElementById('heroAvatarIcon');
    if (heroAvatar) {
      heroAvatar.classList.remove('hero-cast-anim');
      void heroAvatar.offsetWidth; // trigger reflow
      heroAvatar.classList.add('hero-cast-anim');
    }
  },

  /**
   * แสดง Toast Notification สไตล์ RPG ลอยบนหน้าจอ
   * @param {string} message ข้อความแจ้งเตือน
   * @param {'success'|'error'|'info'|'warning'} type ประเภทของแจ้งเตือน
   * @param {string} title หัวข้อ
   * @param {number} duration ระยะเวลาแสดงผล (ms)
   */
  showToast(message, type = 'info', title = '', duration = 3500) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast-item toast-${type}`;

    let icon = '🔔';
    let defaultTitle = 'แจ้งเตือน';

    if (type === 'success') {
      icon = '✅';
      defaultTitle = 'สำเร็จ';
    } else if (type === 'error') {
      icon = '❌';
      defaultTitle = 'ข้อผิดพลาด';
    } else if (type === 'warning') {
      icon = '⚠️';
      defaultTitle = 'คำเตือน';
    } else if (type === 'info') {
      icon = '💡';
      defaultTitle = 'ข้อมูล';
    }

    toast.innerHTML = `
      <div class="toast-icon">${icon}</div>
      <div class="toast-content">
        <div class="toast-title">${title || defaultTitle}</div>
        <div class="toast-msg">${message}</div>
      </div>
      <button type="button" class="toast-close" title="ปิด">&times;</button>
    `;

    const closeBtn = toast.querySelector('.toast-close');
    const dismiss = () => {
      if (toast.classList.contains('removing')) return;
      toast.classList.add('removing');
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 250);
    };

    closeBtn.addEventListener('click', dismiss);

    container.appendChild(toast);

    if (duration > 0) {
      setTimeout(dismiss, duration);
    }
  },

  /**
   * แสดง RPG Confirm Dialog (คืนค่า Promise<boolean>)
   */
  confirm(message, options = {}) {
    return new Promise((resolve) => {
      const modal = document.getElementById('modalCustomDialog');
      const titleEl = document.getElementById('dialogTitle');
      const msgEl = document.getElementById('dialogMessage');
      const iconEl = document.getElementById('dialogIcon');
      const inputContainer = document.getElementById('dialogInputContainer');
      const btnConfirm = document.getElementById('btnDialogConfirm');
      const btnCancel = document.getElementById('btnDialogCancel');

      if (!modal || !titleEl || !msgEl || !btnConfirm || !btnCancel) {
        resolve(window.confirm ? window.confirm(message) : true);
        return;
      }

      titleEl.textContent = options.title || 'ยืนยันการดำเนินการ';
      msgEl.textContent = message;
      iconEl.textContent = options.icon || '❓';
      if (inputContainer) inputContainer.style.display = 'none';

      btnConfirm.textContent = options.confirmText || 'ตกลง';
      btnCancel.textContent = options.cancelText || 'ยกเลิก';
      btnCancel.style.display = 'inline-flex';

      const cleanup = (result) => {
        btnConfirm.removeEventListener('click', onConfirm);
        btnCancel.removeEventListener('click', onCancel);
        modal.classList.remove('active');
        resolve(result);
      };

      const onConfirm = () => cleanup(true);
      const onCancel = () => cleanup(false);

      btnConfirm.addEventListener('click', onConfirm);
      btnCancel.addEventListener('click', onCancel);

      modal.classList.add('active');
    });
  },

  /**
   * แสดง RPG Prompt Dialog (คืนค่า Promise<string|null>)
   */
  prompt(message, options = {}) {
    return new Promise((resolve) => {
      const modal = document.getElementById('modalCustomDialog');
      const titleEl = document.getElementById('dialogTitle');
      const msgEl = document.getElementById('dialogMessage');
      const iconEl = document.getElementById('dialogIcon');
      const inputContainer = document.getElementById('dialogInputContainer');
      const inputEl = document.getElementById('dialogInput');
      const btnConfirm = document.getElementById('btnDialogConfirm');
      const btnCancel = document.getElementById('btnDialogCancel');

      if (!modal || !inputEl) {
        resolve(window.prompt ? window.prompt(message, options.defaultValue || '') : null);
        return;
      }

      titleEl.textContent = options.title || 'กรุณากรอกข้อมูล';
      msgEl.textContent = message;
      iconEl.textContent = options.icon || '✏️';

      if (inputContainer) inputContainer.style.display = 'block';
      inputEl.value = options.defaultValue || '';
      inputEl.type = options.inputType || 'text';
      inputEl.placeholder = options.placeholder || '';

      btnConfirm.textContent = options.confirmText || 'ยืนยัน';
      btnCancel.textContent = options.cancelText || 'ยกเลิก';
      btnCancel.style.display = 'inline-flex';

      const cleanup = (result) => {
        btnConfirm.removeEventListener('click', onConfirm);
        btnCancel.removeEventListener('click', onCancel);
        inputEl.removeEventListener('keydown', onKeyDown);
        modal.classList.remove('active');
        resolve(result);
      };

      const onConfirm = () => cleanup(inputEl.value.trim());
      const onCancel = () => cleanup(null);
      const onKeyDown = (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          onConfirm();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          onCancel();
        }
      };

      btnConfirm.addEventListener('click', onConfirm);
      btnCancel.addEventListener('click', onCancel);
      inputEl.addEventListener('keydown', onKeyDown);

      modal.classList.add('active');
      setTimeout(() => inputEl.focus(), 100);
    });
  },

  /**
   * แสดง RPG Alert Dialog
   */
  alert(message, options = {}) {
    return new Promise((resolve) => {
      const modal = document.getElementById('modalCustomDialog');
      const titleEl = document.getElementById('dialogTitle');
      const msgEl = document.getElementById('dialogMessage');
      const iconEl = document.getElementById('dialogIcon');
      const inputContainer = document.getElementById('dialogInputContainer');
      const btnConfirm = document.getElementById('btnDialogConfirm');
      const btnCancel = document.getElementById('btnDialogCancel');

      if (!modal) {
        this.showToast(message, options.type || 'info', options.title || '');
        resolve();
        return;
      }

      titleEl.textContent = options.title || 'แจ้งเตือนจากระบบ';
      msgEl.textContent = message;
      iconEl.textContent = options.icon || (options.type === 'error' ? '❌' : (options.type === 'success' ? '✅' : '🔔'));
      if (inputContainer) inputContainer.style.display = 'none';

      btnConfirm.textContent = options.confirmText || 'ตกลง';
      if (btnCancel) btnCancel.style.display = 'none';

      const cleanup = () => {
        btnConfirm.removeEventListener('click', onConfirm);
        modal.classList.remove('active');
        resolve();
      };

      const onConfirm = () => cleanup();
      btnConfirm.addEventListener('click', onConfirm);

      modal.classList.add('active');
    });
  }
};

window.UI = UI;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = UI;
}
