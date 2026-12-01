import { useState, useRef } from 'react';
import { Modal } from './Modal';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2, Loader2, Download } from 'lucide-react';
import type { StudentInput } from '@/hooks/useStudents';
import * as XLSX from 'xlsx';

interface ExcelUploadModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (data: StudentInput[]) => Promise<void>;
}

interface ParsedRow {
  no: number;
  nama: string;
  nim: string;
  pembimbing: string;
  judulTA: string;
  programStudi: string;
  status: string;
  valid: boolean;
  errors: string[];
}

const EXPECTED_HEADERS = ['no', 'nama', 'nim', 'pembimbing', 'judul ta', 'program studi', 'status'];

function normalizeHeader(h: string): string {
  return h.toString().trim().toLowerCase().replace(/\s+/g, ' ');
}

function normalizeStatus(val: string): 'Aktif' | 'Lulus' | 'Cuti' {
  const lower = val.trim().toLowerCase();
  if (lower === 'lulus') return 'Lulus';
  if (lower === 'cuti') return 'Cuti';
  return 'Aktif';
}

export function ExcelUploadModal({ open, onClose, onImport }: ExcelUploadModalProps) {
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [parseError, setParseError] = useState('');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ success: boolean; message: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setParsedRows([]);
    setFileName('');
    setParseError('');
    setImporting(false);
    setImportResult(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setParseError('');
    setImportResult(null);
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });

        if (json.length === 0) {
          setParseError('File Excel kosong atau tidak memiliki data.');
          setParsedRows([]);
          return;
        }

        // Check headers
        const rawHeaders = Object.keys(json[0]).map(normalizeHeader);
        const missingHeaders = EXPECTED_HEADERS.filter(
          (h) => !rawHeaders.some((rh) => rh.includes(h))
        );

        if (missingHeaders.length > 0) {
          setParseError(
            `Kolom tidak ditemukan: ${missingHeaders.join(', ')}. Format yang diharapkan: No | Nama | NIM | Pembimbing | Judul TA | Program Studi | Status`
          );
          setParsedRows([]);
          return;
        }

        // Map headers to keys
        const headerKeys = Object.keys(json[0]);
        const findKey = (search: string) =>
          headerKeys.find((k) => normalizeHeader(k).includes(search)) || '';

        const noKey = findKey('no');
        const namaKey = findKey('nama');
        const nimKey = findKey('nim');
        const pembimbingKey = findKey('pembimbing');
        const judulKey = findKey('judul');
        const prodiKey = findKey('program');
        const statusKey = findKey('status');

        const rows: ParsedRow[] = json.map((row, idx) => {
          const errors: string[] = [];
          const nama = String(row[namaKey] || '').trim();
          const nim = String(row[nimKey] || '').trim();
          const pembimbing = String(row[pembimbingKey] || '').trim();
          const judulTA = String(row[judulKey] || '').trim();
          const programStudi = String(row[prodiKey] || '').trim();
          const status = String(row[statusKey] || 'Aktif').trim();

          if (!nama) errors.push('Nama kosong');
          if (!nim) errors.push('NIM kosong');
          if (!pembimbing) errors.push('Pembimbing kosong');

          return {
            no: idx + 1,
            nama,
            nim,
            pembimbing,
            judulTA,
            programStudi,
            status,
            valid: errors.length === 0,
            errors,
          };
        });

        setParsedRows(rows);
      } catch {
        setParseError('Gagal membaca file. Pastikan file berformat .xlsx atau .xls yang valid.');
        setParsedRows([]);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const validRows = parsedRows.filter((r) => r.valid);

  const handleImport = async () => {
    if (validRows.length === 0) return;
    setImporting(true);
    setImportResult(null);

    try {
      const inputs: StudentInput[] = validRows.map((r) => ({
        nim: r.nim,
        name: r.nama,
        program: r.programStudi,
        advisor: r.pembimbing,
        thesisTitle: r.judulTA,
        status: normalizeStatus(r.status),
      }));

      await onImport(inputs);
      setImportResult({
        success: true,
        message: `Berhasil mengimpor ${inputs.length} data mahasiswa.`,
      });
    } catch (err) {
      setImportResult({
        success: false,
        message: err instanceof Error ? err.message : 'Gagal mengimpor data.',
      });
    } finally {
      setImporting(false);
    }
  };

  const handleDownloadTemplate = () => {
    const templateData = [
      {
        No: 1,
        Nama: 'John Doe',
        NIM: '2021001001',
        Pembimbing: 'Dr. Ahmad, M.Kom.',
        'Judul TA': 'Implementasi Sistem Informasi Berbasis Web',
        'Program Studi': 'Teknik Informatika',
        Status: 'Aktif',
      },
      {
        No: 2,
        Nama: 'Jane Smith',
        NIM: '2021001002',
        Pembimbing: 'Dr. Budi, M.T.',
        'Judul TA': 'Analisis Performa Jaringan Komputer',
        'Program Studi': 'Sistem Informasi',
        Status: 'Aktif',
      },
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data Mahasiswa');

    // Set column widths
    ws['!cols'] = [
      { wch: 5 },   // No
      { wch: 25 },  // Nama
      { wch: 15 },  // NIM
      { wch: 25 },  // Pembimbing
      { wch: 45 },  // Judul TA
      { wch: 25 },  // Program Studi
      { wch: 10 },  // Status
    ];

    XLSX.writeFile(wb, 'template_data_mahasiswa.xlsx');
  };

  return (
    <Modal open={open} onClose={handleClose} title="Import Data Mahasiswa dari Excel" maxWidth="max-w-3xl">
      <div className="space-y-4">
        {/* Info format */}
        <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700 ring-1 ring-blue-200">
          <p className="font-medium">Format kolom Excel yang diharapkan:</p>
          <p className="mt-1 font-mono text-xs">No | Nama | NIM | Pembimbing | Judul TA | Program Studi | Status</p>
          <p className="mt-1 text-xs">Status: Aktif, Lulus, atau Cuti</p>
        </div>

        {/* Download template & File input */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="label-base">Pilih File Excel</label>
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFile}
              className="input-base file:mr-3 file:rounded-md file:border-0 file:bg-navy-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-navy-700 hover:file:bg-navy-100"
            />
          </div>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="btn-secondary whitespace-nowrap"
          >
            <Download className="h-4 w-4" /> Download Template
          </button>
        </div>

        {/* Parse error */}
        {parseError && (
          <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{parseError}</p>
          </div>
        )}

        {/* Import result */}
        {importResult && (
          <div
            className={`flex items-start gap-2 rounded-lg p-3 text-sm ring-1 ${
              importResult.success
                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                : 'bg-red-50 text-red-700 ring-red-200'
            }`}
          >
            {importResult.success ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <p>{importResult.message}</p>
          </div>
        )}

        {/* Preview table */}
        {parsedRows.length > 0 && !importResult?.success && (
          <>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-navy-800">
                <FileSpreadsheet className="mr-1 inline h-4 w-4" />
                Pratinjau: {fileName}
              </p>
              <p className="text-sm text-slate-500">
                {validRows.length} dari {parsedRows.length} baris valid
              </p>
            </div>

            <div className="max-h-64 overflow-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-navy-50/50">
                    <th className="px-3 py-2 font-semibold text-navy-700">No</th>
                    <th className="px-3 py-2 font-semibold text-navy-700">Nama</th>
                    <th className="px-3 py-2 font-semibold text-navy-700">NIM</th>
                    <th className="px-3 py-2 font-semibold text-navy-700">Pembimbing</th>
                    <th className="px-3 py-2 font-semibold text-navy-700">Judul TA</th>
                    <th className="px-3 py-2 font-semibold text-navy-700">Prodi</th>
                    <th className="px-3 py-2 font-semibold text-navy-700">Status</th>
                    <th className="px-3 py-2 font-semibold text-navy-700">Valid</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {parsedRows.map((row) => (
                    <tr
                      key={row.no}
                      className={row.valid ? '' : 'bg-red-50/50'}
                    >
                      <td className="px-3 py-2 text-slate-500">{row.no}</td>
                      <td className="px-3 py-2 font-medium text-navy-900">{row.nama}</td>
                      <td className="px-3 py-2 font-mono text-slate-600">{row.nim}</td>
                      <td className="px-3 py-2 text-slate-600">{row.pembimbing}</td>
                      <td className="max-w-[200px] truncate px-3 py-2 text-slate-600" title={row.judulTA}>
                        {row.judulTA}
                      </td>
                      <td className="px-3 py-2 text-slate-600">{row.programStudi}</td>
                      <td className="px-3 py-2 text-slate-600">{row.status}</td>
                      <td className="px-3 py-2">
                        {row.valid ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <span className="text-red-500" title={row.errors.join(', ')}>
                            <AlertCircle className="h-4 w-4" />
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <button type="button" onClick={handleClose} className="btn-secondary" disabled={importing}>
            {importResult?.success ? 'Tutup' : 'Batal'}
          </button>
          {!importResult?.success && (
            <button
              type="button"
              onClick={handleImport}
              className="btn-primary"
              disabled={importing || validRows.length === 0}
            >
              {importing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Mengimpor...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" /> Import {validRows.length} Data
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
