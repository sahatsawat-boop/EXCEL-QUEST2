/**
 * Excel Quest - Characters Registry & Archetypes
 */

const Characters = {
  SpreadsheetMagician: {
    id: 'spreadsheet_magician',
    name: 'Spreadsheet Magician',
    title: 'จอมเวทสเปรดชีต (Spreadsheet Magician)',
    avatarUrl: 'assets/spreadsheet_magician.jpg',
    avatarEmoji: '🧙‍♂️',
    description: 'จอมเวทผู้กล้าหาญและทรงเกียรติ ผู้ควบคุมพลังแห่งตารางสเปรดชีต สวมชุดคลุมลวดลายตารางกริด และถือคทาเวทมนตร์แห่งเซลล์ข้อมูล คอยนำทางเหล่านักเรียนเข้าสู่การประลองสูตรเวทมนตร์',
    stats: {
      hp: 100,
      maxHp: 100,
      shield: 3,
      level: 1,
      exp: 0,
      manaPotions: 2,
      scrolls: 2
    },
    abilities: [
      { id: 'formula_blast', name: 'Formula Blast', desc: 'ยิงลำแสงสูตรเวทมนตร์สร้างความเสียหาย' },
      { id: 'syntax_barrier', name: 'Syntax Barrier', desc: 'สร้างเกราะป้องกันความผิดพลาดของไวยากรณ์' }
    ]
  }
};

if (typeof window !== 'undefined') {
  window.Characters = Characters;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Characters;
}
