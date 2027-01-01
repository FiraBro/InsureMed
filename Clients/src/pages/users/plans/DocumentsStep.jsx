import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { FiFile, FiFileText, FiTrash2, FiUpload } from "react-icons/fi";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
]);
const ALLOWED_EXTENSIONS = /\.(pdf|jpe?g|png)$/i;

export default function DocumentsStep({
  fileInputRef,
  handleFileChange,
  onRemoveFile,
  formData,
}) {
  const [isDragging, setIsDragging] = useState(false);

  const addValidFiles = (incoming) => {
    const valid = [];
    const rejected = [];

    Array.from(incoming || []).forEach((file) => {
      const validType =
        ALLOWED_MIME_TYPES.has(file.type) || ALLOWED_EXTENSIONS.test(file.name);
      if (!validType) {
        rejected.push(`${file.name} (unsupported format)`);
        return;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        rejected.push(`${file.name} (exceeds 10 MB)`);
        return;
      }
      valid.push(file);
    });

    if (rejected.length > 0) {
      toast.error(`Skipped: ${rejected.join(", ")}`);
    }

    if (valid.length > 0) {
      const existingKeys = new Set(
        formData.files.map((f) => `${f.name}-${f.size}-${f.lastModified}`),
      );
      const uniqueNew = valid.filter(
        (f) => !existingKeys.has(`${f.name}-${f.size}-${f.lastModified}`),
      );
      if (uniqueNew.length > 0) {
        handleFileChange([...formData.files, ...uniqueNew]);
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    addValidFiles(e.dataTransfer.files);
  };

  const handleRemove = (idx) => {
    if (onRemoveFile) {
      onRemoveFile(idx);
    } else {
      handleFileChange(formData.files.filter((_, i) => i !== idx));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">
          Supporting Documents
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Attach your ID, medical records, or any supporting verification files.
        </p>
      </div>

      <div>
        <Label className="mb-3 block">Required Documents</Label>
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
            isDragging
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 bg-white hover:border-blue-400"
          }`}
        >
          <FiUpload
            className={`w-12 h-12 mx-auto mb-4 transition-colors ${
              isDragging ? "text-blue-600" : "text-gray-400"
            }`}
          />
          <p className="font-medium text-gray-700 mb-2">
            {isDragging
              ? "Drop your files here"
              : "Drag & drop files or click to upload"}
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Supported files: PDF, JPG, PNG (Max 10 MB each)
          </p>

          {/* Hidden file input */}
          <input
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            ref={fileInputRef}
            className="hidden"
            onChange={(e) => {
              addValidFiles(e.target.files);
              e.target.value = "";
            }}
          />

          {/* Trigger Button */}
          <Button
            variant="outline"
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="cursor-pointer border-gray-300 hover:bg-gray-50"
          >
            <FiFile className="mr-2" />
            Choose Files
          </Button>
        </div>
      </div>

      {formData.files.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Uploaded Files ({formData.files.length})</Label>
          </div>
          {formData.files.map((file, idx) => (
            <div
              key={`${file.name}-${file.size}-${idx}`}
              className="flex items-center justify-between gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg"
            >
              <div className="flex items-center min-w-0">
                <FiFileText className="w-5 h-5 text-blue-500 mr-3 shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium text-sm text-gray-900 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge
                  variant="outline"
                  className="bg-emerald-50 text-emerald-700 border-emerald-200"
                >
                  Ready
                </Badge>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  aria-label={`Remove ${file.name}`}
                  className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <FiTrash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
