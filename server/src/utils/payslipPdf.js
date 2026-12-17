import { jsPDF } from 'jspdf';

const amount = new Intl.NumberFormat('en-ET', {
  minimumFractionDigits: 2, maximumFractionDigits: 2,
});

export function createPayslipPdf(record) {
  const pdf = new jsPDF({ unit: 'pt', format: 'a4', compress: true });
  const width = pdf.internal.pageSize.getWidth();
  const height = pdf.internal.pageSize.getHeight();
  const margin = 48;
  let y = 0;

  function heading() {
    pdf.setTextColor('#087f6d').setFont('helvetica', 'bold').setFontSize(16);
    pdf.text('Hadiya Zone Science & Technology Department', margin, margin);
    pdf.setTextColor('#334155').setFont('helvetica', 'normal').setFontSize(11);
    pdf.text(`Payroll advice | ${record.month} | Amounts in ETB`, margin, margin + 19);
    pdf.setDrawColor('#087f6d').line(margin, margin + 30, width - margin, margin + 30);
    y = margin + 52;
  }

  function printRow(label, value, emphasized = false) {
    pdf.setFont('helvetica', emphasized ? 'bold' : 'normal').setFontSize(11);
    const lines = pdf.splitTextToSize(label, width - 2 * margin - (value ? 110 : 0));
    const rowHeight = lines.length * 14 + 10;
    if (y + rowHeight > height - margin) {
      pdf.addPage();
      heading();
      pdf.setFont('helvetica', emphasized ? 'bold' : 'normal').setFontSize(11);
    }
    pdf.setTextColor(emphasized ? '#087f6d' : '#1e293b');
    pdf.text(lines, margin, y, { lineHeightFactor: 14 / 11 });
    if (value) {
      pdf.text(value, width - margin, y, { align: 'right' });
      pdf.setDrawColor('#e2e8f0').line(margin, y + rowHeight - 16, width - margin, y + rowHeight - 16);
    }
    y += rowHeight;
  }

  heading();
  printRow(`Employee: ${record.employee.fullName}`);
  printRow(`Employee ID: ${record.employee.serialNumber}`);
  printRow(`Department: ${record.employee.department}`);
  y += 6;
  printRow('Gross pay', amount.format(record.gross));
  printRow(record.incomeTaxLabel, amount.format(-record.incomeTax || 0));
  printRow(record.pensionLabel, amount.format(-record.pension || 0));
  const showBreakdown = record.deductionItems.some((item) => item.id !== 'other-deductions');
  printRow(showBreakdown ? 'Other deductions subtotal' : 'Other deductions', amount.format(-record.otherDeductions || 0));
  if (showBreakdown) {
    for (const deduction of record.deductionItems) {
      printRow(`  ${deduction.name}`, amount.format(-deduction.amount || 0));
    }
  }
  printRow('Net pay', amount.format(record.net), true);
  printRow('Employer pension contribution', amount.format(record.employerPension));

  return Buffer.from(pdf.output('arraybuffer'));
}
