const PizZip = require('pizzip');

const TARGET_SHEET_NAME = 'KCS MIX';
const MAX_EXCEL_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

const KCS_MIX_COLUMN_MAP = [
  { header: 'Fam 1+', normalized: 'fam 1+', fieldKey: 'cd_test1_fam_ket_qua', label: 'Test 1 - Fam' },
  { header: 'Hex 1+', normalized: 'hex 1+', fieldKey: 'cd_test1_hex_ket_qua', label: 'Test 1 - Hex' },
  { header: 'Fam 2+', normalized: 'fam 2+', fieldKey: 'cd_test2_fam_ket_qua', label: 'Test 2 - Fam' },
  { header: 'Hex 2+', normalized: 'hex 2+', fieldKey: 'cd_test2_hex_ket_qua', label: 'Test 2 - Hex' },
  { header: 'Fam 3+', normalized: 'fam 3+', fieldKey: 'cd_test3_fam_ket_qua', label: 'Test 3 - Fam' },
  { header: 'Hex 3+', normalized: 'hex 3+', fieldKey: 'cd_test3_hex_ket_qua', label: 'Test 3 - Hex' }
];

function decodeXmlEntities(str) {
  if (!str) return '';
  return str
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&amp;/g, '&');
}

function normalizeHeaderName(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function parseXmlAttributes(attrString) {
  const attrs = {};
  const attrRegex = /([A-Za-z0-9_:-]+)\s*=\s*"([^"]*)"/g;
  let match;
  while ((match = attrRegex.exec(attrString)) !== null) {
    attrs[match[1]] = decodeXmlEntities(match[2]);
  }
  return attrs;
}

function columnLettersToIndex(letters) {
  let index = 0;
  const upper = letters.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    index = index * 26 + (upper.charCodeAt(i) - 64);
  }
  return index - 1;
}

function extractTextFromXmlContainer(xmlSnippet) {
  if (!xmlSnippet) return '';
  const parts = [];
  const tRegex = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g;
  let m;
  while ((m = tRegex.exec(xmlSnippet)) !== null) {
    parts.push(decodeXmlEntities(m[1]));
  }
  return parts.join('');
}

function parseSharedStrings(zip) {
  const file = zip.file('xl/sharedStrings.xml');
  if (!file) return [];
  const xml = file.asText();
  const strings = [];
  const siRegex = /<si(?:\s[^>]*)?>([\s\S]*?)<\/si>/g;
  let match;
  while ((match = siRegex.exec(xml)) !== null) {
    strings.push(extractTextFromXmlContainer(match[1]));
  }
  return strings;
}

function resolveSheetPath(zip, targetSheetName = TARGET_SHEET_NAME) {
  const workbookFile = zip.file('xl/workbook.xml');
  if (!workbookFile) {
    throw new Error('File Excel không hợp lệ (thiếu xl/workbook.xml).');
  }

  const workbookXml = workbookFile.asText();
  const sheets = [];
  const sheetTagRegex = /<sheet\s+([^>]*?)\/?>/g;
  let match;
  while ((match = sheetTagRegex.exec(workbookXml)) !== null) {
    const attrs = parseXmlAttributes(match[1]);
    if (attrs.name) {
      sheets.push({
        name: attrs.name,
        relId: attrs['r:id'] || attrs.id || ''
      });
    }
  }

  if (sheets.length === 0) {
    throw new Error('Không tìm thấy sheet nào trong file Excel.');
  }

  const targetUpper = targetSheetName.trim().toUpperCase();
  const matchedSheet =
    sheets.find((s) => s.name === targetSheetName) ||
    sheets.find((s) => s.name.trim().toUpperCase() === targetUpper);

  if (!matchedSheet) {
    const available = sheets.map((s) => s.name).join(', ');
    throw new Error(`Không tìm thấy sheet "${targetSheetName}" trong file Excel. Các sheet hiện có: ${available}`);
  }

  const relsFile = zip.file('xl/_rels/workbook.xml.rels');
  if (!relsFile) {
    throw new Error('File Excel không hợp lệ (thiếu xl/_rels/workbook.xml.rels).');
  }

  const relsXml = relsFile.asText();
  const relTagRegex = /<Relationship\s+([^>]*?)\/?>/g;
  let targetPath = null;
  while ((match = relTagRegex.exec(relsXml)) !== null) {
    const attrs = parseXmlAttributes(match[1]);
    if (attrs.Id === matchedSheet.relId && attrs.Target) {
      targetPath = attrs.Target;
      break;
    }
  }

  if (!targetPath) {
    throw new Error(`Không thể xác định đường dẫn dữ liệu cho sheet "${matchedSheet.name}".`);
  }

  let normalizedPath = targetPath.replace(/^\/+/, '');
  if (!normalizedPath.startsWith('xl/')) {
    normalizedPath = `xl/${normalizedPath}`;
  }

  if (!zip.file(normalizedPath)) {
    throw new Error(`Không tìm thấy nội dung XML của sheet "${matchedSheet.name}".`);
  }

  return { sheetName: matchedSheet.name, sheetPath: normalizedPath };
}

function parseWorksheetRows(sheetXml, sharedStrings) {
  const rows = [];
  const rowRegex = /<row\b([^>]*)>([\s\S]*?)<\/row>/g;
  let rowMatch;
  let autoRowNum = 0;

  while ((rowMatch = rowRegex.exec(sheetXml)) !== null) {
    const rowAttrs = parseXmlAttributes(rowMatch[1]);
    autoRowNum += 1;
    const rowNumber = rowAttrs.r ? parseInt(rowAttrs.r, 10) : autoRowNum;
    const rowBody = rowMatch[2];
    const cells = {};
    let autoColIdx = 0;

    const cellRegex = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let cellMatch;
    while ((cellMatch = cellRegex.exec(rowBody)) !== null) {
      const cellAttrs = parseXmlAttributes(cellMatch[1]);
      const cellBody = cellMatch[2] || '';

      let colIdx = autoColIdx;
      if (cellAttrs.r) {
        const refMatch = /^([A-Za-z]+)\d+$/.exec(cellAttrs.r);
        if (refMatch) {
          colIdx = columnLettersToIndex(refMatch[1]);
        }
      }
      autoColIdx = colIdx + 1;

      const cellType = cellAttrs.t || 'n';
      let value = '';

      if (cellType === 'inlineStr') {
        const isMatch = /<is(?:\s[^>]*)?>([\s\S]*?)<\/is>/.exec(cellBody);
        value = isMatch ? extractTextFromXmlContainer(isMatch[1]) : '';
      } else {
        const vMatch = /<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/.exec(cellBody);
        const rawVal = vMatch ? decodeXmlEntities(vMatch[1]) : '';
        if (cellType === 's') {
          const idx = parseInt(rawVal, 10);
          value = Number.isInteger(idx) && sharedStrings[idx] !== undefined ? sharedStrings[idx] : '';
        } else if (cellType === 'b') {
          value = rawVal === '1' ? 'TRUE' : rawVal === '0' ? 'FALSE' : rawVal;
        } else {
          value = rawVal;
        }
      }

      const trimmed = String(value ?? '').trim();
      if (trimmed !== '') {
        cells[colIdx] = trimmed;
      }
    }

    if (Object.keys(cells).length > 0) {
      rows.push({ rowNumber, cells });
    }
  }

  return rows;
}

/**
 * Parse an Excel (.xlsx / .xlsm) binary buffer/ArrayBuffer and extract
 * Fam 1+/Hex 1+/Fam 2+/Hex 2+/Fam 3+/Hex 3+ rows from sheet "KCS MIX".
 *
 * @param {ArrayBuffer|Uint8Array|Buffer} binaryData
 * @returns {{
 *   sheetName: string,
 *   headerRowNumber: number,
 *   matchedColumns: string[],
 *   missingColumns: string[],
 *   rows: Array<{ rowNumber: number, label: string, values: Record<string, string> }>
 * }}
 */
function parseKcsMixExcel(binaryData) {
  if (!binaryData) {
    throw new Error('Không có dữ liệu file Excel.');
  }

  const byteLength = binaryData.byteLength !== undefined ? binaryData.byteLength : binaryData.length;
  if (byteLength > MAX_EXCEL_FILE_BYTES) {
    throw new Error('File Excel vượt quá giới hạn 10 MB.');
  }

  let zip;
  try {
    zip = new PizZip(binaryData);
  } catch {
    throw new Error('Không thể đọc file Excel. Vui lòng chọn file định dạng .xlsx hoặc .xlsm hợp lệ.');
  }

  const { sheetName, sheetPath } = resolveSheetPath(zip, TARGET_SHEET_NAME);
  const sharedStrings = parseSharedStrings(zip);
  const sheetXml = zip.file(sheetPath).asText();
  const parsedRows = parseWorksheetRows(sheetXml, sharedStrings);

  if (parsedRows.length === 0) {
    throw new Error(`Sheet "${sheetName}" không có dữ liệu.`);
  }

  const targetByNorm = new Map(KCS_MIX_COLUMN_MAP.map((col) => [col.normalized, col]));

  let bestHeaderIdx = -1;
  let bestColMapping = null;
  let bestMatchCount = 0;

  const maxHeaderScan = Math.min(parsedRows.length, 30);
  for (let i = 0; i < maxHeaderScan; i++) {
    const row = parsedRows[i];
    const colMapping = {};
    let matchCount = 0;

    for (const [colIdxStr, cellVal] of Object.entries(row.cells)) {
      const norm = normalizeHeaderName(cellVal);
      const spec = targetByNorm.get(norm);
      if (spec && colMapping[spec.fieldKey] === undefined) {
        colMapping[spec.fieldKey] = parseInt(colIdxStr, 10);
        matchCount += 1;
      }
    }

    if (matchCount > bestMatchCount) {
      bestMatchCount = matchCount;
      bestHeaderIdx = i;
      bestColMapping = colMapping;
      if (matchCount === KCS_MIX_COLUMN_MAP.length) {
        break;
      }
    }
  }

  if (!bestColMapping || bestMatchCount === 0) {
    const expected = KCS_MIX_COLUMN_MAP.map((c) => c.header).join(', ');
    throw new Error(`Không tìm thấy các cột (${expected}) trong sheet "${sheetName}".`);
  }

  const headerRow = parsedRows[bestHeaderIdx];
  const matchedColIndices = new Set(Object.values(bestColMapping));
  const matchedColumns = KCS_MIX_COLUMN_MAP.filter((c) => bestColMapping[c.fieldKey] !== undefined).map((c) => c.header);
  const missingColumns = KCS_MIX_COLUMN_MAP.filter((c) => bestColMapping[c.fieldKey] === undefined).map((c) => c.header);

  // Pick a non-target column before or outside matched columns to display as context in combobox
  const contextColCandidates = Object.keys(headerRow.cells)
    .map((k) => parseInt(k, 10))
    .filter((idx) => !matchedColIndices.has(idx))
    .sort((a, b) => a - b);

  const dataRows = [];
  for (let i = bestHeaderIdx + 1; i < parsedRows.length; i++) {
    const row = parsedRows[i];
    const values = {};
    let hasAnyValue = false;

    for (const col of KCS_MIX_COLUMN_MAP) {
      const colIdx = bestColMapping[col.fieldKey];
      if (colIdx !== undefined && row.cells[colIdx] !== undefined) {
        values[col.fieldKey] = row.cells[colIdx];
        hasAnyValue = true;
      }
    }

    if (!hasAnyValue) continue;

    let contextText = '';
    for (const ctxIdx of contextColCandidates) {
      if (row.cells[ctxIdx]) {
        contextText = row.cells[ctxIdx];
        break;
      }
    }

    const previewParts = [];
    if (values.cd_test1_fam_ket_qua !== undefined) previewParts.push(`Fam1+: ${values.cd_test1_fam_ket_qua}`);
    if (values.cd_test1_hex_ket_qua !== undefined) previewParts.push(`Hex1+: ${values.cd_test1_hex_ket_qua}`);

    const rowPrefix = contextText ? `Dòng ${row.rowNumber} (${contextText})` : `Dòng ${row.rowNumber}`;
    const label = previewParts.length > 0 ? `${rowPrefix} — ${previewParts.join(', ')}` : rowPrefix;

    dataRows.push({
      rowNumber: row.rowNumber,
      label,
      values
    });
  }

  if (dataRows.length === 0) {
    throw new Error(`Sheet "${sheetName}" không có dòng dữ liệu nào bên dưới hàng tiêu đề (dòng ${headerRow.rowNumber}).`);
  }

  return {
    sheetName,
    headerRowNumber: headerRow.rowNumber,
    matchedColumns,
    missingColumns,
    rows: dataRows
  };
}

module.exports = {
  TARGET_SHEET_NAME,
  MAX_EXCEL_FILE_BYTES,
  KCS_MIX_COLUMN_MAP,
  parseKcsMixExcel
};
