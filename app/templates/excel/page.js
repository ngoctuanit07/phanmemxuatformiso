'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import AlertBanner from '@/components/AlertBanner';
import {
  parseKcsMixExcel,
  isSupportedExcelFileName,
  SUPPORTED_EXCEL_EXTENSIONS,
  KCS_MIX_ALL_HEADER_SPECS,
  saveSharedKcsMixData,
  loadSharedKcsMixData,
  clearSharedKcsMixData
} from '@/lib/excel-kcs-mix';

export default function ModuleExcelDataPage() {
  const fileInputRef = useRef(null);
  const [sharedData, setSharedData] = useState(null);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const existing = loadSharedKcsMixData();
    if (existing) {
      setSharedData(existing);
    }
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!isSupportedExcelFileName(file.name)) {
      setStatus({
        type: 'danger',
        message: `Định dạng file chưa được hỗ trợ. Vui lòng chọn file Excel (${SUPPORTED_EXCEL_EXTENSIONS.join(', ')}).`
      });
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseKcsMixExcel(buffer);
      const payload = {
        fileName: file.name,
        ...parsed,
        uploadedAt: new Date().toISOString()
      };

      const saved = saveSharedKcsMixData(payload);
      if (!saved) {
        throw new Error('Không thể lưu dữ liệu Excel vào bộ nhớ trình duyệt.');
      }

      setSharedData(payload);
      setStatus({
        type: 'success',
        message: `Đã nạp file "${file.name}" (sheet ${parsed.sheetName}, ${parsed.rows.length} dòng). Dữ liệu đã sẵn sàng để chọn trong từng biểu mẫu.`
      });
    } catch (err) {
      setStatus({
        type: 'danger',
        message: err?.message || 'Không thể đọc dữ liệu từ file Excel.'
      });
    }
  };

  const handleClear = () => {
    clearSharedKcsMixData();
    setSharedData(null);
    setStatus({
      type: 'info',
      message: 'Đã xóa dữ liệu Excel dùng chung khỏi bộ nhớ trình duyệt.'
    });
  };

  const matchedColSpecs = sharedData
    ? KCS_MIX_ALL_HEADER_SPECS.filter((col) => (sharedData.matchedColumns || []).includes(col.header))
    : [];

  return (
    <div>
      <PageHeader
        icon="bi-file-earmark-excel-fill text-success"
        title="Dữ Liệu Excel Dùng Chung (KCS MIX)"
        subtitle="Tải file Excel một lần tại Module Biểu Mẫu để sử dụng và chọn dữ liệu cho từng template khi điền form."
        className="mb-3"
        actions={
          <>
            <Link href="/templates/regular" className="btn btn-outline-secondary d-flex align-items-center gap-1">
              <i className="bi bi-collection" aria-hidden="true"></i>
              <span>Template Thường Quy</span>
            </Link>
            <Link href="/templates/iso" className="btn btn-outline-secondary d-flex align-items-center gap-1">
              <i className="bi bi-patch-check" aria-hidden="true"></i>
              <span>Template ISO</span>
            </Link>
            <Link href="/fill" className="btn btn-primary d-flex align-items-center gap-1 shadow-sm">
              <i className="bi bi-pencil-square" aria-hidden="true"></i>
              <span>Điền Biểu Mẫu</span>
            </Link>
          </>
        }
      />

      {status && (
        <AlertBanner
          type={status.type}
          message={status.message}
          onClose={() => setStatus(null)}
          className="mb-3"
        />
      )}

      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body p-4">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div>
              <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
                <i className="bi bi-cloud-arrow-up text-success" aria-hidden="true"></i>
                <span>Nạp File Excel Nguồn (Sheet: <code>KCS MIX</code>)</span>
              </h5>
              <p className="text-muted small mb-0">
                Hỗ trợ: {SUPPORTED_EXCEL_EXTENSIONS.join(', ')}. Sau khi nạp, khi vào từng template sẽ có danh sách chọn dòng dữ liệu tương ứng.
              </p>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept={SUPPORTED_EXCEL_EXTENSIONS.join(',')}
                className="d-none"
                aria-label="Chọn file Excel KCS MIX dùng chung"
                onChange={handleUpload}
              />
              <button
                type="button"
                className="btn btn-success d-flex align-items-center gap-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <i className="bi bi-upload" aria-hidden="true"></i>
                <span>{sharedData ? 'Đổi file Excel khác' : 'Tải file Excel lên'}</span>
              </button>

              {sharedData && (
                <button
                  type="button"
                  className="btn btn-outline-danger d-flex align-items-center gap-1"
                  onClick={handleClear}
                >
                  <i className="bi bi-trash" aria-hidden="true"></i>
                  <span>Xóa dữ liệu</span>
                </button>
              )}
            </div>
          </div>

          {sharedData && (
            <div className="mt-3 pt-3 border-top row g-2 small">
              <div className="col-12 col-md-4">
                <span className="text-muted">File đang nạp:</span>{' '}
                <strong className="text-dark">{sharedData.fileName}</strong>
              </div>
              <div className="col-6 col-md-2">
                <span className="text-muted">Sheet:</span>{' '}
                <code>{sharedData.sheetName}</code>
              </div>
              <div className="col-6 col-md-2">
                <span className="text-muted">Số dòng:</span>{' '}
                <span className="badge bg-success-subtle text-success border border-success-subtle">
                  {sharedData.rows.length} dòng
                </span>
              </div>
              <div className="col-12 col-md-4">
                <span className="text-muted">Cập nhật:</span>{' '}
                <span>{sharedData.uploadedAt ? new Date(sharedData.uploadedAt).toLocaleString('vi-VN') : '-'}</span>
              </div>
              <div className="col-12">
                <span className="text-muted">Các cột nhận diện:</span>{' '}
                {(sharedData.matchedColumns || []).map((col) => (
                  <code key={col} className="me-2">{col}</code>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {!sharedData ? (
        <div className="card shadow-sm border-0">
          <div className="card-body text-center py-5 text-muted">
            <i className="bi bi-file-earmark-spreadsheet fs-1 d-block mb-2 text-success opacity-75" aria-hidden="true"></i>
            <div className="fw-semibold text-dark mb-1">Chưa có dữ liệu Excel dùng chung</div>
            <div className="small">Nhấn &ldquo;Tải file Excel lên&rdquo; để nạp dữ liệu từ sheet <code>KCS MIX</code> cho toàn bộ Module Biểu Mẫu.</div>
          </div>
        </div>
      ) : (
        <div className="card shadow-sm border-0">
          <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <h6 className="mb-0 fw-bold">
              Xem Trước Dữ Liệu Đã Nạp ({sharedData.rows.length} dòng)
            </h6>
            <span className="text-muted small">Mỗi template sẽ tự động lọc các cột phù hợp</span>
          </div>
          <div className="table-responsive">
            <table className="table table-sm table-hover table-bordered align-middle mb-0" style={{ fontSize: '0.85rem' }}>
              <thead className="table-light">
                <tr>
                  <th style={{ width: '70px' }} className="text-center">Dòng</th>
                  <th style={{ minWidth: '220px' }}>Nhãn hiển thị</th>
                    {matchedColSpecs.map((col) => (
                      <th key={col.normalized} className="text-center">{col.header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sharedData.rows.map((row, idx) => (
                    <tr key={`${row.rowNumber}-${idx}`}>
                      <td className="text-center fw-semibold">{row.rowNumber}</td>
                      <td>{row.label}</td>
                      {matchedColSpecs.map((col) => (
                        <td key={col.normalized} className="text-center font-monospace">
                          {row.rawByHeader?.[col.normalized] ?? '-'}
                        </td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
