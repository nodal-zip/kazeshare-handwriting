import {
  Archive,
  File as FileIcon,
  FileText,
  Film,
  Image as ImageIcon,
  Music,
  Presentation,
  RefreshCw,
  Table2,
  Trash2,
} from 'lucide-react';
import {
  formatFileSize,
  getFileCategory,
  getFileExtension,
} from '../lib/fileUtils';
import type { FileCategory } from '../types/transfer';

interface FileRowProps {
  fileName: string;
  fileSize: number;
  fileType?: string;
  previewUrl?: string;
  onReplace?: () => void;
  onRemove?: () => void;
  variant?: 'surface' | 'paper';
}

const CATEGORY_ICON: Record<FileCategory, typeof FileIcon> = {
  pdf: FileText,
  docx: FileText,
  xlsx: Table2,
  pptx: Presentation,
  image: ImageIcon,
  video: Film,
  audio: Music,
  archive: Archive,
  generic: FileIcon,
};

export function FileRow({
  fileName,
  fileSize,
  fileType = '',
  previewUrl,
  onReplace,
  onRemove,
  variant = 'surface',
}: FileRowProps) {
  const category = getFileCategory(fileName, fileType);
  const Icon = CATEGORY_ICON[category];
  const extension = getFileExtension(fileName);

  return (
    <div className={`ks-file-row ${variant === 'paper' ? 'ks-file-row--paper' : ''}`}>
      <div className="ks-file-tile ks-file-tile--lg" aria-hidden="true">
        {previewUrl ? (
          <img src={previewUrl} alt="" />
        ) : (
          <Icon size={20} strokeWidth={1.6} />
        )}
      </div>

      <div className="ks-file-body">
        <p className="ks-file-name" title={fileName}>
          {fileName}
        </p>
        <div className="ks-file-meta">
          <span className="ks-mono">{extension}</span>
          <span>{formatFileSize(fileSize)}</span>
        </div>
      </div>

      {(onReplace || onRemove) && (
        <div className="ks-file-actions">
          {onReplace && (
            <button
              type="button"
              className="ks-btn ks-btn--quiet ks-btn--sm"
              onClick={onReplace}
              aria-label="Choose a different file"
              title="Choose a different file"
            >
              <RefreshCw size={15} aria-hidden="true" />
              <span>Replace</span>
            </button>
          )}
          {onRemove && (
            <button
              type="button"
              className="ks-btn ks-btn--danger ks-btn--sm"
              onClick={onRemove}
              aria-label="Remove selected file"
              title="Remove selected file"
            >
              <Trash2 size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
