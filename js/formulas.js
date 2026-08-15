/**
 * Excel Formula Evaluation & Parsing Engine
 * รองรับ: AVERAGE, MEDIAN, MODE, MODE.SNGL, MAX, MIN, IF, Nested Formulas & Cell Range Lookups
 */

const FormulaEngine = {
  /**
   * ตรวจสอบไวยากรณ์และคำนวณผลลัพธ์ของสูตร Excel
   * @param {string} formulaText ข้อความสูตร เช่น =AVERAGE(B2:B6) หรือ =IF(C2>=50, "ผ่าน", "ตก")
   * @param {Object} tableData ข้อมูลตาราง { headers: ['A', 'B', ...], rows: [ { A: '...', B: 50 }, ... ] }
   * @returns {Object} { isValid: boolean, result: any, normalized: string, error?: string, parsedFn?: string }
   */
  evaluate(formulaText, tableData) {
    if (!formulaText || typeof formulaText !== 'string') {
      return { isValid: false, error: 'กรุณากรอกสูตร' };
    }

    const trimmed = formulaText.trim();
    if (!trimmed.startsWith('=')) {
      return { 
        isValid: false, 
        error: 'สูตร Excel ต้องขึ้นต้นด้วยเครื่องหมายเท่ากับ (=) เสมอ' 
      };
    }

    const cleanFormula = trimmed.substring(1).trim();
    if (!cleanFormula) {
      return { isValid: false, error: 'กรุณาระบุสูตรหลังเครื่องหมาย =' };
    }

    // ตรวจสอบวงเล็บเปิด-ปิดว่าครบคู่หรือไม่
    let openCount = 0;
    for (let char of cleanFormula) {
      if (char === '(') openCount++;
      if (char === ')') openCount--;
      if (openCount < 0) {
        return { isValid: false, error: 'วงเล็บปิดเกินหรืออยู่ผิดตำแหน่ง' };
      }
    }
    if (openCount > 0) {
      return { isValid: false, error: `วงเล็บเปิด-ปิดไม่ครบคู่ (ขาดวงเล็บปิดอีก ${openCount} ตัว)` };
    }

    try {
      const result = this._evaluateExpression(cleanFormula, tableData);
      return {
        isValid: true,
        result: result,
        normalized: '=' + cleanFormula.toUpperCase(),
        error: null
      };
    } catch (err) {
      return {
        isValid: false,
        error: err.message || 'รูปแบบสูตรไม่ถูกต้อง'
      };
    }
  },

  /**
   * ดึงค่าจากเซลล์ เช่น B2, C4, A1
   */
  getCellValue(cellRef, tableData) {
    // ลบสัญลักษณ์ $ สำหรับ absolute reference ออก เช่น B$2 -> B2
    const cleanRef = cellRef.replace(/\$/g, '').toUpperCase().trim();
    const match = cleanRef.match(/^([A-Z]+)(\d+)$/);
    if (!match) {
      // อาจเป็นตัวเลขหรือข้อความธรรมดา
      if (cleanRef !== '' && !isNaN(cleanRef)) return Number(cleanRef);
      return cleanRef.replace(/^["']|["']$/g, '');
    }

    const colLetter = match[1];
    const rowNum = parseInt(match[2], 10); // 1-indexed
    const rowIndex = rowNum - 1;

    if (!tableData || !tableData.grid) {
      return '';
    }

    const grid = tableData.grid;
    const rowObj = (Array.isArray(grid) && grid.find(r => r && r.row === rowNum)) || grid[rowIndex];

    if (rowObj && rowObj[colLetter] !== undefined) {
      const val = rowObj[colLetter];
      if (val === '' || val === null || val === undefined) return '';
      if (typeof val === 'number') return val;
      if (typeof val === 'string' && val.trim() !== '' && !isNaN(Number(val))) {
        return Number(val);
      }
      return val;
    }

    return '';
  },

  /**
   * ดึงชุดข้อมูลตัวเลขจากช่วงเซลล์ เช่น B2:B6 หรือ B2:C4
   */
  getRangeValues(rangeStr, tableData) {
    const cleanRange = rangeStr.replace(/\$/g, '').toUpperCase().trim();
    const parts = cleanRange.split(':');
    
    if (parts.length === 1) {
      // เซลล์เดี่ยว
      const val = this.getCellValue(parts[0], tableData);
      return typeof val === 'number' ? [val] : (isNaN(val) ? [] : [Number(val)]);
    }

    if (parts.length === 2) {
      const startMatch = parts[0].match(/^([A-Z]+)(\d+)$/);
      const endMatch = parts[1].match(/^([A-Z]+)(\d+)$/);

      if (!startMatch || !endMatch) {
        throw new Error(`รูปแบบช่วงเซลล์ไม่ถูกต้อง: ${rangeStr}`);
      }

      const startCol = startMatch[1].charCodeAt(0);
      const endCol = endMatch[1].charCodeAt(0);
      const startRow = parseInt(startMatch[2], 10);
      const endRow = parseInt(endMatch[2], 10);

      const minCol = Math.min(startCol, endCol);
      const maxCol = Math.max(startCol, endCol);
      const minRow = Math.min(startRow, endRow);
      const maxRow = Math.max(startRow, endRow);

      const values = [];
      const grid = tableData.grid || [];

      for (let r = minRow; r <= maxRow; r++) {
        const rowIndex = r - 1;
        if (grid[rowIndex]) {
          for (let c = minCol; c <= maxCol; c++) {
            const colLetter = String.fromCharCode(c);
            if (grid[rowIndex][colLetter] !== undefined) {
              const rawVal = grid[rowIndex][colLetter];
              if (rawVal !== '' && rawVal !== null && rawVal !== undefined) {
                const num = Number(rawVal);
                if (!isNaN(num)) {
                  values.push(num);
                }
              }
            }
          }
        }
      }
      return values;
    }

    return [];
  },

  /**
   * คำนวณฟังก์ชันหรือนิพจน์ภายใน
   */
  _evaluateExpression(expr, tableData) {
    expr = expr.trim();

    // 1. ตรวจสอบฟังก์ชันระดับบนสุด
    const fnMatch = expr.match(/^([A-Z0-9_\.]+)\s*\((.*)\)$/i);
    if (fnMatch) {
      const fnName = fnMatch[1].toUpperCase();
      const rawArgs = fnMatch[2];
      const args = this._splitArguments(rawArgs);

      switch (fnName) {
        case 'AVERAGE':
        case 'AVERAGEA':
          return this._calcAverage(args, tableData);

        case 'MEDIAN':
          return this._calcMedian(args, tableData);

        case 'MODE':
        case 'MODE.SNGL':
        case 'MODE.MULT':
          return this._calcMode(args, tableData);

        case 'MAX':
        case 'MAXA':
          return this._calcMax(args, tableData);

        case 'MIN':
        case 'MINA':
          return this._calcMin(args, tableData);

        case 'IF':
          return this._calcIf(args, tableData);

        case 'SUM':
          return this._calcSum(args, tableData);

        case 'COUNT':
          return this._calcCount(args, tableData);

        default:
          throw new Error(`ไม่พบฟังก์ชัน =${fnName}() ในระบบที่กำหนด`);
      }
    }

    // 2. ตรวจสอบการเปรียบเทียบเงื่อนไขเดี่ยว เช่น C2>=50 หรือ 85>80
    const compOpMatch = expr.match(/^(.*?)\s*(>=|<=|<>|>|<|=)\s*(.*)$/);
    if (compOpMatch) {
      const leftVal = this._evaluateExpression(compOpMatch[1], tableData);
      const op = compOpMatch[2];
      const rightVal = this._evaluateExpression(compOpMatch[3], tableData);
      return this._compare(leftVal, op, rightVal);
    }

    // 3. จัดการข้อความ (String literal) ที่อยู่ในเครื่องหมายคำพูด ""
    if ((expr.startsWith('"') && expr.endsWith('"')) || (expr.startsWith("'") && expr.endsWith("'"))) {
      return expr.slice(1, -1);
    }

    // 4. ตัวเลขล้วน
    if (!isNaN(expr) && expr !== '') {
      return Number(expr);
    }

    // 5. เซลล์อ้างอิง เช่น B2 หรือช่วง B2:B6
    if (expr.includes(':')) {
      const vals = this.getRangeValues(expr, tableData);
      return vals.length === 1 ? vals[0] : vals;
    }

    const cellRefMatch = expr.match(/^[A-Z]+\$?[0-9]+$/i);
    if (cellRefMatch) {
      return this.getCellValue(expr, tableData);
    }

    // ข้อความธรรมดาที่อาจลืมใส่ ""
    return expr;
  },

  /**
   * แยก arguments ในวงเล็บโดยไม่ตัด comma ที่อยู่ข้างในวงเล็บย่อยหรือเครื่องหมายคำพูด
   */
  _splitArguments(rawArgs) {
    const args = [];
    let current = '';
    let depth = 0;
    let inQuotes = false;
    let quoteChar = '';

    for (let i = 0; i < rawArgs.length; i++) {
      const char = rawArgs[i];

      if ((char === '"' || char === "'") && !inQuotes) {
        inQuotes = true;
        quoteChar = char;
        current += char;
      } else if (char === quoteChar && inQuotes) {
        inQuotes = false;
        current += char;
      } else if (char === '(' && !inQuotes) {
        depth++;
        current += char;
      } else if (char === ')' && !inQuotes) {
        depth--;
        current += char;
      } else if (char === ',' && depth === 0 && !inQuotes) {
        args.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    if (inQuotes) {
      throw new Error('เครื่องหมายคำพูด ("...") เปิดและปิดไม่ครบคู่');
    }

    if (current.trim() !== '') {
      args.push(current.trim());
    }

    return args;
  },

  /**
   * ดึงตัวเลขทั้งหมดจาก arguments (รองรับทั้งช่วงเซลล์ B2:B6 และค่าเดี่ยว)
   */
  _extractNumberList(args, tableData) {
    let numbers = [];
    for (const arg of args) {
      if (arg.includes(':')) {
        numbers.push(...this.getRangeValues(arg, tableData));
      } else {
        const evaluated = this._evaluateExpression(arg, tableData);
        if (Array.isArray(evaluated)) {
          numbers.push(...evaluated.filter(n => typeof n === 'number' && !isNaN(n)));
        } else if (typeof evaluated === 'number' && !isNaN(evaluated)) {
          numbers.push(evaluated);
        } else if (!isNaN(Number(evaluated)) && evaluated !== '') {
          numbers.push(Number(evaluated));
        }
      }
    }
    return numbers;
  },

  /**
   * คำนวณ AVERAGE(ช่วงข้อมูล)
   */
  _calcAverage(args, tableData) {
    if (args.length === 0) throw new Error('สูตร AVERAGE ต้องระบุช่วงข้อมูล เช่น =AVERAGE(B2:B6)');
    const numbers = this._extractNumberList(args, tableData);
    if (numbers.length === 0) throw new Error('ไม่พบข้อมูลตัวเลขในช่วงที่ระบุสำหรับคำนวณ AVERAGE');
    
    const sum = numbers.reduce((acc, val) => acc + val, 0);
    const avg = sum / numbers.length;
    // ปัดเศษให้สวยงามถ้ามีทศนิยม
    return Math.round((avg + Number.EPSILON) * 100) / 100;
  },

  /**
   * คำนวณ MEDIAN(ช่วงข้อมูล) -> มัธยฐาน
   */
  _calcMedian(args, tableData) {
    if (args.length === 0) throw new Error('สูตร MEDIAN ต้องระบุช่วงข้อมูล เช่น =MEDIAN(B2:B6)');
    const numbers = this._extractNumberList(args, tableData);
    if (numbers.length === 0) throw new Error('ไม่พบข้อมูลตัวเลขในช่วงที่ระบุสำหรับคำนวณ MEDIAN');

    const sorted = [...numbers].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);

    let median;
    if (sorted.length % 2 !== 0) {
      median = sorted[mid];
    } else {
      median = (sorted[mid - 1] + sorted[mid]) / 2;
    }
    return Math.round((median + Number.EPSILON) * 100) / 100;
  },

  /**
   * คำนวณ MODE / MODE.SNGL(ช่วงข้อมูล) -> ฐานนิยม
   */
  _calcMode(args, tableData) {
    if (args.length === 0) throw new Error('สูตร MODE ต้องระบุช่วงข้อมูล เช่น =MODE(B2:B6)');
    const numbers = this._extractNumberList(args, tableData);
    if (numbers.length === 0) throw new Error('ไม่พบข้อมูลตัวเลขในช่วงที่ระบุสำหรับคำนวณ MODE');

    const freqMap = new Map();
    let maxFreq = 0;

    for (const num of numbers) {
      const count = (freqMap.get(num) || 0) + 1;
      freqMap.set(num, count);
      if (count > maxFreq) {
        maxFreq = count;
      }
    }

    if (maxFreq <= 1) {
      return '#N/A (ไม่มีค่าซ้ำ)';
    }

    // หาค่าแรกที่ความถี่สูงสุดตามลำดับที่พบ
    for (const num of numbers) {
      if (freqMap.get(num) === maxFreq) {
        return num;
      }
    }

    return '#N/A';
  },

  /**
   * คำนวณ MAX(ช่วงข้อมูล)
   */
  _calcMax(args, tableData) {
    if (args.length === 0) throw new Error('สูตร MAX ต้องระบุช่วงข้อมูล เช่น =MAX(B2:B6)');
    const numbers = this._extractNumberList(args, tableData);
    if (numbers.length === 0) throw new Error('ไม่พบข้อมูลตัวเลขในช่วงที่ระบุสำหรับคำนวณ MAX');
    return Math.max(...numbers);
  },

  /**
   * คำนวณ MIN(ช่วงข้อมูล)
   */
  _calcMin(args, tableData) {
    if (args.length === 0) throw new Error('สูตร MIN ต้องระบุช่วงข้อมูล เช่น =MIN(B2:B6)');
    const numbers = this._extractNumberList(args, tableData);
    if (numbers.length === 0) throw new Error('ไม่พบข้อมูลตัวเลขในช่วงที่ระบุสำหรับคำนวณ MIN');
    return Math.min(...numbers);
  },

  /**
   * คำนวณ SUM(ช่วงข้อมูล)
   */
  _calcSum(args, tableData) {
    const numbers = this._extractNumberList(args, tableData);
    return numbers.reduce((acc, val) => acc + val, 0);
  },

  /**
   * คำนวณ COUNT(ช่วงข้อมูล)
   */
  _calcCount(args, tableData) {
    const numbers = this._extractNumberList(args, tableData);
    return numbers.length;
  },

  /**
   * คำนวณ IF(logical_test, value_if_true, [value_if_false])
   */
  _calcIf(args, tableData) {
    if (args.length < 2 || args.length > 3) {
      throw new Error('ฟังก์ชัน IF ต้องมี 2 หรือ 3 ส่วนประกอบ: =IF(เงื่อนไข, ถ้าจริง, ถ้าเท็จ)');
    }

    const conditionResult = this._evaluateCondition(args[0], tableData);
    if (conditionResult) {
      return this._evaluateExpression(args[1], tableData);
    } else {
      if (args.length >= 3) {
        return this._evaluateExpression(args[2], tableData);
      }
      return false;
    }
  },

  /**
   * ประเมินเงื่อนไขตรรกะ
   */
  _evaluateCondition(conditionStr, tableData) {
    conditionStr = conditionStr.trim();
    // ค้นหาตัวดำเนินการเปรียบเทียบ
    const compMatch = conditionStr.match(/^(.*?)\s*(>=|<=|<>|!=|>|<|=)\s*(.*)$/);
    if (!compMatch) {
      // อาจเป็นค่า Boolean โดยตรงหรือตัวเลข
      const val = this._evaluateExpression(conditionStr, tableData);
      return Boolean(val);
    }

    const leftRaw = compMatch[1];
    const op = compMatch[2] === '!=' ? '<>' : compMatch[2];
    const rightRaw = compMatch[3];

    const leftVal = this._evaluateExpression(leftRaw, tableData);
    const rightVal = this._evaluateExpression(rightRaw, tableData);

    return this._compare(leftVal, op, rightVal);
  },

  /**
   * ฟังก์ชันเปรียบเทียบค่า
   */
  _compare(left, op, right) {
    const isNum = v => (typeof v === 'number' && !isNaN(v)) || (typeof v === 'string' && v.trim() !== '' && !isNaN(Number(v)));
    const isNumeric = isNum(left) && isNum(right) && typeof left !== 'boolean' && typeof right !== 'boolean';

    const numLeft = isNumeric ? Number(left) : NaN;
    const numRight = isNumeric ? Number(right) : NaN;

    const l = isNumeric ? numLeft : String(left !== null && left !== undefined ? left : '').toLowerCase().trim();
    const r = isNumeric ? numRight : String(right !== null && right !== undefined ? right : '').toLowerCase().trim();

    switch (op) {
      case '=':
        return l === r;
      case '<>':
        return l !== r;
      case '>':
        return l > r;
      case '<':
        return l < r;
      case '>=':
        return l >= r;
      case '<=':
        return l <= r;
      default:
        return false;
    }
  },

  /**
   * ตรวจสอบว่าคำตอบของนักเรียนตรงกับเฉลยหรือไม่ (Strict Match Formula Validation)
   */
  validateAnswer(userFormula, expectedFormulaOrAnswers, tableData) {
    if (!userFormula || typeof userFormula !== 'string') {
      return { isCorrect: false, error: 'กรุณากรอกสูตรคำนวณ', userResult: null };
    }

    const trimmed = userFormula.trim();
    if (!trimmed.startsWith('=')) {
      return { isCorrect: false, error: 'สูตร Excel ต้องขึ้นต้นด้วยเครื่องหมายเท่ากับ (=) เสมอ', userResult: null };
    }

    // ป้องกันการกรอกค่าคำตอบโดยตรง เช่น =95 หรือ ="ผ่าน"
    const formulaBody = trimmed.substring(1).trim();
    const hasFunctionCall = /^[A-Z0-9_\.]+\s*\(/i.test(formulaBody);
    if (!hasFunctionCall && !formulaBody.includes(':') && !/[><=]/.test(formulaBody)) {
      return {
        isCorrect: false,
        error: 'กรุณาเขียนสูตรคำนวณโดยใช้ฟังก์ชัน Excel (เช่น =MAX(...), =IF(...)) ไม่ใช่การพิมพ์ตัวเลขหรือคำตอบโดยตรง',
        userResult: null
      };
    }

    const evalResult = this.evaluate(userFormula, tableData);
    if (!evalResult.isValid) {
      return { isCorrect: false, error: evalResult.error, userResult: null };
    }

    // ฟังก์ชันทำความสะอาดสูตรเพื่อนำมาเปรียบเทียบ
    const normalize = f => (f || '')
      .replace(/\$/g, '')
      .replace(/\s+/g, '')
      .toUpperCase();

    const cleanUser = normalize(userFormula);

    const expectedList = Array.isArray(expectedFormulaOrAnswers)
      ? expectedFormulaOrAnswers
      : [expectedFormulaOrAnswers];

    for (const expected of expectedList) {
      const cleanExpected = normalize(expected);
      if (cleanUser === cleanExpected) {
        return { isCorrect: true, userResult: evalResult.result, matchType: 'exact_formula' };
      }
    }

    // หากโครงสร้างสูตรยังไม่ตรง
    return {
      isCorrect: false,
      userResult: evalResult.result,
      error: `สูตรยังไม่ตรงกับรูปแบบที่ต้องการ (ตัวอย่างโครงสร้างที่ถูกต้อง: ${expectedList[0]})`
    };
  }
};

if (typeof window !== 'undefined') {
  window.FormulaEngine = FormulaEngine;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FormulaEngine;
}
