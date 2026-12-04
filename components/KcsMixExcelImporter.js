'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  parseKcsMixExcel,
  isSupportedExcelFileName,
  SUPPORTED_EXCEL_EXTENSIONS,
  KCS_MIX_POSITIVE_COLUMNS,
  KCS_MIX_NEGATIVE_COLUMNS,
  KCS_MIX_GENERAL_COLUMNS,
  KCS_MIX_FQC012_POSITIVE_COLUMNS,
  KCS_MIX_FQC012_NEGATIVE_COLUMNS,
  KCS_MIX_FQC005_V2_ASFV_POSITIVE_COLUMNS,
  KCS_MIX_FQC005_V2_ASFV_NEGATIVE_COLUMNS,
  KCS_MIX_FQC013_01_POSITIVE_COLUMNS,
  KCS_MIX_FQC013_01_NEGATIVE_COLUMNS,
  KCS_MIX_FQC005_02_14STD_POSITIVE_COLUMNS,
  KCS_MIX_FQC005_02_14STD_NEGATIVE_COLUMNS,
  KCS_MIX_FQC003_02_POSITIVE_COLUMNS,
  KCS_MIX_FQC003_02_NEGATIVE_COLUMNS,
  KCS_MIX_FQC004_02_POSITIVE_COLUMNS,
  KCS_MIX_FQC004_02_NEGATIVE_COLUMNS,
  KCS_MIX_FQC005_02_POSITIVE_COLUMNS,
  KCS_MIX_FQC005_02_NEGATIVE_COLUMNS,
  KCS_MIX_COLUMN_MAP,
  extractKcsMixValuesForKeys,
  saveSharedKcsMixData,
  loadSharedKcsMixData
} from '@/lib/excel-kcs-mix';

/**
 * Compute supported KCS MIX columns for the current form.
 * When `supportedFieldKeys` is provided and non-empty, restricts to those keys;
 * otherwise supports all columns defined in `KCS_MIX_COLUMN_MAP`.
 *
 * @param {Set<string>|string[]|null|undefined} supportedFieldKeys
 */
export function getKcsMixSupport(supportedFieldKeys, templateCode = null) {
  const keySet =
    supportedFieldKeys instanceof Set
      ? supportedFieldKeys
      : Array.isArray(supportedFieldKeys)
        ? new Set(supportedFieldKeys)
        : null;

  const hasFilter = keySet && keySet.size > 0;
  const allPosCols =
    templateCode === 'FQC-005-V2-ASFV'
      ? KCS_MIX_FQC005_V2_ASFV_POSITIVE_COLUMNS
      : templateCode === 'FQC-013-01'
        ? KCS_MIX_FQC013_01_POSITIVE_COLUMNS
        : templateCode === 'FQC-005-02-14STD'
          ? KCS_MIX_FQC005_02_14STD_POSITIVE_COLUMNS
          : templateCode === 'FQC-003-02'
            ? KCS_MIX_FQC003_02_POSITIVE_COLUMNS
            : templateCode === 'FQC-004-02'
              ? KCS_MIX_FQC004_02_POSITIVE_COLUMNS
              : templateCode === 'FQC-005-02'
                ? KCS_MIX_FQC005_02_POSITIVE_COLUMNS
                : [...KCS_MIX_POSITIVE_COLUMNS, ...KCS_MIX_FQC012_POSITIVE_COLUMNS];
  const allNegCols =
    templateCode === 'FQC-005-V2-ASFV'
      ? KCS_MIX_FQC005_V2_ASFV_NEGATIVE_COLUMNS
      : templateCode === 'FQC-013-01'
        ? KCS_MIX_FQC013_01_NEGATIVE_COLUMNS
        : templateCode === 'FQC-005-02-14STD'
          ? KCS_MIX_FQC005_02_14STD_NEGATIVE_COLUMNS
          : templateCode === 'FQC-003-02'
            ? KCS_MIX_FQC003_02_NEGATIVE_COLUMNS
            : templateCode === 'FQC-004-02'
              ? KCS_MIX_FQC004_02_NEGATIVE_COLUMNS
              : templateCode === 'FQC-005-02'
                ? KCS_MIX_FQC005_02_NEGATIVE_COLUMNS
                : [...KCS_MIX_NEGATIVE_COLUMNS, ...KCS_MIX_FQC012_NEGATIVE_COLUMNS];

  const supportedPosCols = hasFilter
    ? allPosCols.filter((c) => keySet.has(c.fieldKey))
    : KCS_MIX_POSITIVE_COLUMNS;
  const supportedNegCols = hasFilter
    ? allNegCols.filter((c) => keySet.has(c.fieldKey))
    : KCS_MIX_NEGATIVE_COLUMNS;
  const supportedGenCols = hasFilter
    ? KCS_MIX_GENERAL_COLUMNS.filter((c) => keySet.has(c.fieldKey))
    : KCS_MIX_GENERAL_COLUMNS;

  const supportedKeys = new Set([
    ...supportedPosCols.map((c) => c.fieldKey),
    ...supportedNegCols.map((c) => c.fieldKey),
    ...supportedGenCols.map((c) => c.fieldKey)
  ]);

  return {
    supported: supportedPosCols.length > 0 || supportedNegCols.length > 0 || supportedGenCols.length > 0,
    supportsPositive: supportedPosCols.length > 0,
    supportsNegative: supportedNegCols.length > 0,
    supportsGeneral: supportedGenCols.length > 0,
    supportedPosCols,
    supportedNegCols,
    supportedGenCols,
    supportedKeys
  };
}

/**
 * Shared Excel KCS MIX importer component for any form supporting `onBatchChange`.
 */
export default function KcsMixExcelImporter({
  onBatchChange,
  supportedFieldKeys = null,
  templateCode = null,
  className = 'mb-3'
}) {
  const kcsMixSupport = getKcsMixSupport(supportedFieldKeys, templateCode);
  const excelInputRef = useRef(null);
  const [excelFileName, setExcelFileName] = useState('');
  const [excelRows, setExcelRows] = useState([]);
  const [selectedExcelRowIdx, setSelectedExcelRowIdx] = useState('');
  const [excelStatus, setExcelStatus] = useState(null);

  const pickSupportedValues = (rowOrValues) => {
    const rowObj = rowOrValues && (rowOrValues.rawByHeader || rowOrValues.values)
      ? rowOrValues
      : { values: rowOrValues || {} };
    return extractKcsMixValuesForKeys(rowObj, kcsMixSupport.supportedKeys, templateCode);
  };

  useEffect(() => {
    const shared = loadSharedKcsMixData();
    if (!shared || !Array.isArray(shared.rows)) return;

    const supportedRows = shared.rows
      .map((row) => ({ ...row, values: pickSupportedValues(row) }))
      .filter((row) => Object.keys(row.values).length > 0);

    if (supportedRows.length > 0) {
      setExcelFileName(shared.fileName || 'Excel dùng chung');
      setExcelRows(supportedRows);
      setSelectedExcelRowIdx('');
      setExcelStatus({
        type: 'info',
        message: `Đang dùng dữ liệu Excel chung "${shared.fileName || 'KCS MIX'}" (${supportedRows.length} dòng). Chọn dòng bên dưới để điền vào biểu mẫu này.`
      });
    }
  }, []);

  if (!kcsMixSupport.supported) {
    return null;
  }

  const getPartialMissingColumns = (matchedColumns) => {
    const matchedSet = new Set(matchedColumns || []);
    const missing = [];
    if (kcsMixSupport.supportsPositive) {
      const posHeaders = kcsMixSupport.supportedPosCols.filter((c) => c.normalized).map((c) => c.header);
      if (posHeaders.some((h) => matchedSet.has(h))) {
        missing.push(...posHeaders.filter((h) => !matchedSet.has(h)));
      }
    }
    if (kcsMixSupport.supportsNegative) {
      const negHeaders = kcsMixSupport.supportedNegCols.filter((c) => c.normalized).map((c) => c.header);
      if (negHeaders.some((h) => matchedSet.has(h))) {
        missing.push(...negHeaders.filter((h) => !matchedSet.has(h)));
      }
    }
    return missing;
  };

  const handleExcelUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!isSupportedExcelFileName(file.name)) {
      setExcelRows([]);
      setSelectedExcelRowIdx('');
      setExcelStatus({
        type: 'danger',
        message: `Định dạng file chưa được hỗ trợ. Vui lòng chọn file Excel (${SUPPORTED_EXCEL_EXTENSIONS.join(', ')}).`
      });
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseKcsMixExcel(buffer);
      const supportedRows = parsed.rows
        .map((row) => ({ ...row, values: pickSupportedValues(row) }))
        .filter((row) => Object.keys(row.values).length > 0);

      if (supportedRows.length === 0) {
        throw new Error(`Sheet "${parsed.sheetName}" không có cột Fam/Hex/Rox phù hợp với biểu mẫu hiện tại.`);
      }

      setExcelFileName(file.name);
      setExcelRows(supportedRows);
      setSelectedExcelRowIdx('0');
      saveSharedKcsMixData({
        fileName: file.name,
        ...parsed,
        uploadedAt: new Date().toISOString()
      });
      onBatchChange?.(supportedRows[0].values);

      const partialMissing = getPartialMissingColumns(parsed.matchedColumns);
      if (partialMissing.length > 0) {
        setExcelStatus({
          type: 'warning',
          message: `Đã nạp "${file.name}" (sheet ${parsed.sheetName}, ${supportedRows.length} dòng) và điền ${supportedRows[0].label}. Thiếu cột: ${partialMissing.join(', ')}.`
        });
      } else {
        setExcelStatus({
          type: 'success',
          message: `Đã nạp "${file.name}" (sheet ${parsed.sheetName}, ${supportedRows.length} dòng) và tự động điền kết quả.`
        });
      }
    } catch (err) {
      setExcelRows([]);
      setSelectedExcelRowIdx('');
      setExcelStatus({
        type: 'danger',
        message: err?.message || 'Không thể đọc dữ liệu từ file Excel.'
      });
    }
  };

  const handleSelectExcelRow = (e) => {
    const idxStr = e.target.value;
    setSelectedExcelRowIdx(idxStr);
    const idx = parseInt(idxStr, 10);
    if (!Number.isInteger(idx) || !excelRows[idx]) return;

    const chosen = excelRows[idx];
    onBatchChange?.(chosen.values);
    setExcelStatus({
      type: 'success',
      message: `Đã điền dữ liệu từ ${chosen.label} (file "${excelFileName}", sheet KCS MIX) vào các trường phù hợp.`
    });
  };

  return (
    <div className={`card border-primary-subtle bg-light ${className}`.trim()}>
      <div className="card-body py-2 px-3">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-file-earmark-excel-fill text-success fs-5" aria-hidden="true"></i>
            <div>
              <div className="fw-semibold small text-dark">
                Nhập nhanh từ Excel (Sheet: <code>KCS MIX</code>)
              </div>
              <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                {kcsMixSupport.supportsPositive && (
                  <span>
                    Chứng dương ({kcsMixSupport.supportedPosCols.map((c, i) => (
                      <span key={c.fieldKey || `${c.header}-${i}`}>{i > 0 ? ', ' : ''}<code>{c.header}</code></span>
                    ))})
                  </span>
                )}
                {kcsMixSupport.supportsPositive && kcsMixSupport.supportsNegative && ' · '}
                {kcsMixSupport.supportsNegative && (
                  <span>
                    Chứng âm ({kcsMixSupport.supportedNegCols.map((c, i) => (
                      <span key={c.fieldKey || `${c.header}-${i}`}>{i > 0 ? ', ' : ''}<code>{c.header}</code></span>
                    ))})
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2 flex-grow-1 justify-content-md-end" style={{ minWidth: '280px' }}>
            <input
              ref={excelInputRef}
              type="file"
              accept={SUPPORTED_EXCEL_EXTENSIONS.join(',')}
              className="d-none"
              aria-label="Chọn file Excel KCS MIX"
              onChange={handleExcelUpload}
            />
            <button
              type="button"
              className="btn btn-sm btn-success d-flex align-items-center gap-1"
              onClick={() => excelInputRef.current?.click()}
            >
              <i className="bi bi-upload" aria-hidden="true"></i>
              <span>{excelFileName ? 'Đổi file Excel' : 'Tải file Excel'}</span>
            </button>

            <select
              className="form-select form-select-sm"
              style={{ maxWidth: '340px' }}
              aria-label="Chọn dòng dữ liệu từ sheet KCS MIX"
              value={selectedExcelRowIdx}
              onChange={handleSelectExcelRow}
              disabled={excelRows.length === 0}
            >
              {excelRows.length === 0 ? (
                <option value="">-- Chọn file Excel hoặc nạp ở Module Biểu Mẫu --</option>
              ) : (
                <>
                  {selectedExcelRowIdx === '' && (
                    <option value="">-- Chọn dòng từ &quot;{excelFileName}&quot; ({excelRows.length} dòng) --</option>
                  )}
                  {excelRows.map((row, idx) => (
                    <option key={`${row.rowNumber}-${idx}`} value={String(idx)}>
                      {row.label}
                    </option>
                  ))}
                </>
              )}
            </select>

            <Link
              href="/templates/excel"
              className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
              title="Quản lý dữ liệu Excel dùng chung trong Module Biểu Mẫu"
            >
              <i className="bi bi-table" aria-hidden="true"></i>
              <span>Kho Excel</span>
            </Link>
          </div>
        </div>

        {excelStatus && (
          <div
            role="alert"
            className={`alert alert-${excelStatus.type} py-1 px-2 mt-2 mb-0 small d-flex align-items-center justify-content-between gap-2`}
          >
            <span>{excelStatus.message}</span>
            <button
              type="button"
              className="btn-close btn-sm"
              aria-label="Đóng thông báo"
              style={{ fontSize: '0.65rem' }}
              onClick={() => setExcelStatus(null)}
            ></button>
          </div>
        )}
      </div>
    </div>
  );
}

export { KCS_MIX_COLUMN_MAP };
