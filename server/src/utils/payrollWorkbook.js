import { crc32, deflateRawSync } from 'node:zlib';

export const PAYROLL_XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const main = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const relationships = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const relationshipFile = 'http://schemas.openxmlformats.org/package/2006/relationships';
const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

function zip(files) {
  const entries = [];
  const directory = [];
  let offset = 0;
  for (const [path, xml] of Object.entries(files)) {
    const name = Buffer.from(path);
    const data = Buffer.from(declaration + xml);
    const packed = deflateRawSync(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(33, 12); // 1 January 1980 in the ZIP date format.
    local.writeUInt32LE(crc32(data), 14);
    local.writeUInt32LE(packed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50);
    central.writeUInt16LE(20, 4);
    local.copy(central, 6, 4, 30);
    central.writeUInt32LE(offset, 42);
    entries.push(local, name, packed);
    directory.push(central, name);
    offset += local.length + name.length + packed.length;
  }

  const index = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(directory.length / 2, 8);
  end.writeUInt16LE(directory.length / 2, 10);
  end.writeUInt32LE(index.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...entries, index, end]);
}

const escapeText = (value) => String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const columns = [
  ['Employee ID', 'employeeId', 19], ['Name', 'employeeName', 30], ['Department', 'department', 32],
  ['Gross (ETB)', 'gross', 17], ['Income Tax (ETB)', 'incomeTax', 21], ['Pension (ETB)', 'pension', 18],
  ['Other Deductions (ETB)', 'otherDeductions', 26], ['Net (ETB)', 'net', 17],
];

export function createPayrollWorkbook(run) {
  const records = [Object.fromEntries(columns.map(([title, key]) => [key, title])), ...(run.rows || [])];
  const cells = records.map((row, index) => {
    const n = index + 1;
    const values = columns.map(([, key], col) => {
      const ref = String.fromCharCode(65 + col) + n;
      const value = row[key];
      if (index > 0 && col >= 3 && value != null && value !== '' && Number.isFinite(Number(value))) {
        return '<c r="' + ref + '" s="2"><v>' + Number(value) + '</v></c>';
      }
      return '<c r="' + ref + '" s="' + (index === 0 ? 1 : 0) + '" t="inlineStr"><is><t xml:space="preserve">' +
        escapeText(value) + '</t></is></c>';
    });
    return '<row r="' + n + '">' + values.join('') + '</row>';
  }).join('');
  const widths = columns.map(([, , width], i) => '<col min="' + (i + 1) + '" max="' + (i + 1) +
    '" width="' + width + '" customWidth="1"/>').join('');

  return zip({
    '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
    '_rels/.rels': '<Relationships xmlns="' + relationshipFile + '"><Relationship Id="rId1" Type="' +
      relationships + '/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml': '<workbook xmlns="' + main + '" xmlns:r="' + relationships +
      '"><sheets><sheet name="Payroll" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': '<Relationships xmlns="' + relationshipFile + '">' +
      '<Relationship Id="rId1" Type="' + relationships + '/worksheet" Target="worksheets/sheet1.xml"/>' +
      '<Relationship Id="rId2" Type="' + relationships + '/styles" Target="styles.xml"/></Relationships>',
    'xl/styles.xml': '<styleSheet xmlns="' + main + '"><fonts count="2"><font><sz val="10"/><name val="Arial"/></font>' +
      '<font><b/><sz val="10"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill>' +
      '<fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="3"><xf xfId="0" numFmtId="0" fontId="0" fillId="0" borderId="0"/>' +
      '<xf xfId="0" numFmtId="0" fontId="1" fillId="0" borderId="0" applyFont="1"/>' +
      '<xf xfId="0" numFmtId="4" fontId="0" fillId="0" borderId="0" applyNumberFormat="1"/></cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
    'xl/worksheets/sheet1.xml': '<worksheet xmlns="' + main + '"><cols>' + widths +
      '</cols><sheetData>' + cells + '</sheetData><autoFilter ref="A1:H' + records.length + '"/></worksheet>',
  });
}
