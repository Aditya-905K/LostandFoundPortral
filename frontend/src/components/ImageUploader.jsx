import { useRef, useState } from "react";
import { ImagePlus, X, UploadCloud } from "lucide-react";

export default function ImageUploader({ onImageSelect }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState("");

  function choose(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Please choose an image smaller than 5 MB.");
      return;
    }
    setPreview(URL.createObjectURL(file));
    onImageSelect(file);
  }

  function clear() {
    if (preview) URL.revokeObjectURL(preview);
    setPreview("");
    onImageSelect(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="field">
      <label>Item photo <span className="optional">(optional)</span></label>
      <input ref={inputRef} className="hidden-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => choose(e.target.files?.[0])} />
      {preview ? (
        <div className="upload-preview"><img src={preview} alt="Selected item preview" /><button type="button" className="remove-image" onClick={clear} aria-label="Remove image"><X size={17} /></button></div>
      ) : (
        <button type="button" className="upload-dropzone" onClick={() => inputRef.current?.click()}>
          <span className="upload-icon"><ImagePlus size={23} /></span>
          <strong>Click to upload a photo</strong>
          <small><UploadCloud size={13} /> PNG, JPG or WEBP · up to 5 MB</small>
        </button>
      )}
    </div>
  );
}
