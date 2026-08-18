import React, { useState, useRef } from 'react';
import { Image as ImageIcon, Download, Upload, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

export default function ImageResizer() {
  const tool = TOOLS.find(t => t.id === 'image-resizer');

  // File Upload states
  const [selectedFile, setSelectedFile] = useState(null);
  const [imageMeta, setImageMeta] = useState({ name: '', width: 0, height: 0, sizeKb: 0 });
  const [previewUrl, setPreviewUrl] = useState('');
  
  // Resizing options
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [maintainRatio, setMaintainRatio] = useState(true);
  const [scaleRatio, setScaleRatio] = useState(100); // percentage scale
  const [format, setFormat] = useState('image/png'); // mimeType
  const [quality, setQuality] = useState(90); // 1-100 quality scale

  // Results
  const [resultUrl, setResultUrl] = useState('');
  const [resultSizeKb, setResultSizeKb] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef(null);
  const originalDimensions = useRef({ width: 0, height: 0 });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    processFile(file);
  };

  const processFile = (file) => {
    setErrorMsg('');
    setResultUrl('');
    
    // Check if it is an image
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Invalid file format. Please select an image file (PNG, JPG, WebP).');
      return;
    }

    setSelectedFile(file);
    const sizeKb = (file.size / 1024).toFixed(1);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        originalDimensions.current = { width: img.width, height: img.height };
        setWidth(img.width);
        setHeight(img.height);
        setImageMeta({
          name: file.name,
          width: img.width,
          height: img.height,
          sizeKb
        });
        setPreviewUrl(event.target.result);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Dimension Change handlers
  const handleWidthChange = (val) => {
    const w = parseInt(val, 10) || 0;
    setWidth(w);
    if (maintainRatio && originalDimensions.current.width > 0) {
      const ratio = originalDimensions.current.height / originalDimensions.current.width;
      setHeight(Math.round(w * ratio));
    }
  };

  const handleHeightChange = (val) => {
    const h = parseInt(val, 10) || 0;
    setHeight(h);
    if (maintainRatio && originalDimensions.current.height > 0) {
      const ratio = originalDimensions.current.width / originalDimensions.current.height;
      setWidth(Math.round(h * ratio));
    }
  };

  const handleRatioScale = (ratioVal) => {
    setScaleRatio(ratioVal);
    if (originalDimensions.current.width > 0) {
      const pct = ratioVal / 100;
      setWidth(Math.round(originalDimensions.current.width * pct));
      setHeight(Math.round(originalDimensions.current.height * pct));
    }
  };

  // Core Processing Loop using Canvas
  const handleProcessImage = () => {
    if (!previewUrl) return;
    setIsProcessing(true);
    setErrorMsg('');

    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        // Clear and draw image
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Convert quality to decimal
        const q = quality / 100;
        
        canvas.toBlob((blob) => {
          if (!blob) throw new Error('Image extraction failed.');
          
          setResultSizeKb((blob.size / 1024).toFixed(1));
          setResultUrl(URL.createObjectURL(blob));
          setIsProcessing(false);
          const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
          trackEvent('tool_complete', { tool_id: 'image-resizer', action: 'resize', format: ext });
        }, format, q);

      } catch (err) {
        setIsProcessing(false);
        setErrorMsg('Error processing image canvas. Try a different format.');
      }
    };
    img.src = previewUrl;
  };

  const handleDownload = () => {
    if (!resultUrl) return;
    const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
    trackEvent('download', { tool_id: 'image-resizer', action: 'download', format: ext });
    const link = document.createElement('a');
    link.href = resultUrl;
    
    // Ext file name
    link.download = `albedoforge-resize-${Date.now()}.${ext}`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setResultUrl('');
    setErrorMsg('');
    setImageMeta({ name: '', width: 0, height: 0, sizeKb: 0 });
  };

  // Drag & drop handlers
  const onDragOver = (e) => e.preventDefault();
  const onDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  return (
    <ToolPageLayout
      tool={tool}
      intro="The AlbedO Forge Image Converter & Resizer is an advanced browser-based media editor designed to resize, compress, and convert images instantly. Heavy image files slow down website load times, consume excess storage space, and exceed attachment limits on emails and upload forms. This tool provides a professional client-side interface to modify width and height (with optional aspect ratio lock), scale images by percentage ratios, adjust compression quality, and convert between standard formats (PNG, JPG, WebP). Because it uses HTML5 Canvas APIs locally inside your browser, your files are processed in millseconds and never uploaded to any server, guaranteeing total privacy."
      explanation={{
        title: "Why Resize and Compress Images?",
        content: "Images taken from smartphones or digital vanity cameras are typically high-resolution files containing millions of pixels, often sizing from 3MB to 15MB. While great for printing, these resolutions are excessive for screens. Resizing reduces the absolute dimensions (width and height in pixels), which drops the file size. Compression optimization, on the other hand, reduces file sizes by adjusting pixel coding standards. JPG and WebP support lossy compression, where small details are discarded to reduce size, and WebP offers superior compression ratios (often saving 30-50% more space than JPEG at the same visual quality)."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. All image scaling and file compression are handled locally on your processor via HTML5 Canvas."
      howItWorks="When you load an image, the tool reads it into a browser Image object. It creates an offscreen HTML5 <canvas> element matching your target dimensions. Using standard canvas drawing APIs, the browser scales the pixels. Finally, the canvas output is exported as a file blob using target quality rates (e.g., JPEG/WebP quality percentage)."
      howToUse={[
        { title: "Upload Your Image", desc: "Drag and drop your PNG, JPG, or WebP image into the upload box, or click to browse local files." },
        { title: "Configure Sizing Parameters", desc: "Adjust the width or height in pixels. Keep the 'Lock Aspect Ratio' checked to prevent visual stretching." },
        { title: "Adjust Compression Quality", desc: "For JPG and WebP formats, adjust the quality slider. Lower percentages reduce file size significantly." },
        { title: "Process and Download", desc: "Click the 'Process Image' button, preview the file size reduction, and download your optimized image." }
      ]}
      examples={[
        { name: "Website Load Optimization", desc: "Convert a heavy 4MB PNG screenshot into a lightweight 150KB WebP image to ensure quick loading times on standard mobile networks." },
        { name: "Email and Form Attachment Checks", desc: "Resize an ultra-high resolution camera photograph to 1200px width to fit under 2MB attachment limits on registration portals." },
        { name: "E-commerce Product Listings", desc: "Batch resize product photos to standard square ratios (e.g. 800x800 pixels) for clean, uniform catalog alignments." }
      ]}
      commonMistakes={[
        { title: "Upscaling blurry images", desc: "Resizing an image to dimensions larger than its original size. Sizing upwards results in pixelated, blurry details." }
      ]}
      faq={[
        { q: "Are my images uploaded to any servers?", a: "No. Unlike other online converters, AlbedO Forge processes your files entirely inside your web browser memory. Your image file is read locally, drawn onto a local canvas, and exported. No third-party or server ever sees your files." },
        { q: "What format should I convert to?", a: "Use WebP for modern website design to save bandwidth. Use JPG for photographs where slight loss of detail is acceptable. Use PNG if you need transparency layers or lossless compression." },
        { q: "What is aspect ratio lock?", a: "Aspect ratio lock preserves the proportional relationship between the width and the height of the image. Disabling it allows you to stretch the image, which can make it look distorted." },
        { q: "Why does resizing make my image blurry?", a: "Scaling an image down is generally clean. However, scaling an image up beyond its original dimensions forces the browser to invent pixels, resulting in blurriness and pixelation." },
        { q: "Do you support GIF resizing?", a: "This version supports static formats like PNG, JPG, and WebP. GIF animations require complex server-side frame splitting, which is outside our client-side scope." }
      ]}
      relatedTools={['color-converter', 'qr-code-generator']}
    >
      <div className="space-y-6">
        
        {/* Upload Drop Zone */}
        {!previewUrl ? (
          <div
            onDragOver={onDragOver}
            onDrop={onDrop}
            onClick={() => fileInputRef.current.click()}
            className="border-2 border-dashed border-gray-300 dark:border-gray-800 rounded-xl p-10 text-center hover:border-blue-500 cursor-pointer transition-all duration-150 bg-gray-50/50 dark:bg-gray-900/10 flex flex-col items-center justify-center gap-3"
          >
            <Upload className="w-10 h-10 text-gray-400 stroke-[1.5]" />
            <div>
              <span className="text-sm font-bold text-gray-850 dark:text-gray-200">Drag & Drop Image Here</span>
              <span className="text-xs text-gray-400 dark:text-gray-500 block mt-1">Supports PNG, JPG, JPEG, and WebP formats</span>
            </div>
            <button className="btn-secondary text-xs mt-2 px-3 py-1.5 pointer-events-none">Browse Files</button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Header info & clear */}
            <div className="flex flex-wrap justify-between items-center gap-4 bg-gray-50 dark:bg-gray-950 p-4 rounded-xl border border-gray-250 dark:border-gray-850">
              <div className="flex items-center gap-3">
                <ImageIcon className="w-5 h-5 text-blue-500" />
                <div className="text-xs">
                  <span className="font-bold text-gray-850 dark:text-white block max-w-xs truncate">{imageMeta.name}</span>
                  <span className="text-gray-450 dark:text-gray-500 block mt-0.5">
                    Original Size: {imageMeta.width} x {imageMeta.height} px ({imageMeta.sizeKb} KB)
                  </span>
                </div>
              </div>
              <button
                onClick={handleClear}
                className="btn-secondary text-xs px-3 py-1.5 text-rose-500 border-rose-200 hover:bg-rose-50 dark:border-rose-950/20"
              >
                Upload Different File
              </button>
            </div>

            {/* Customizer + Preview Split */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-gray-150 dark:border-gray-850">
              
              {/* Customizer */}
              <div className="space-y-4">
                <h3 className="font-bold text-xs text-gray-900 dark:text-white font-mono uppercase tracking-wider">
                  Options
                </h3>

                {/* Sizing inputs */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-text">Width (px)</label>
                    <input
                      type="number"
                      value={width}
                      onChange={(e) => handleWidthChange(e.target.value)}
                      className="input-field py-1.5 text-xs text-center"
                    />
                  </div>
                  <div>
                    <label className="label-text">Height (px)</label>
                    <input
                      type="number"
                      value={height}
                      onChange={(e) => handleHeightChange(e.target.value)}
                      className="input-field py-1.5 text-xs text-center"
                    />
                  </div>
                </div>

                {/* Maintain Ratio lock */}
                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50/50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={maintainRatio}
                    onChange={(e) => setMaintainRatio(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Maintain Aspect Ratio</span>
                </label>

                {/* Percentage slider */}
                <div>
                  <div className="flex justify-between text-xs font-semibold text-gray-650 dark:text-gray-400 mb-1">
                    <span>Resize by Ratio</span>
                    <span>{scaleRatio}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    step="5"
                    value={scaleRatio}
                    onChange={(e) => handleRatioScale(parseInt(e.target.value, 10))}
                    className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>

                {/* Output format dropdown */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-text">Export Format</label>
                    <select
                      value={format}
                      onChange={(e) => setFormat(e.target.value)}
                      className="input-field text-xs py-1.5"
                    >
                      <option value="image/png">PNG</option>
                      <option value="image/jpeg">JPG / JPEG</option>
                      <option value="image/webp">WebP</option>
                    </select>
                  </div>

                  {format !== 'image/png' && (
                    <div>
                      <label className="label-text">Quality ({quality}%)</label>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        value={quality}
                        onChange={(e) => setQuality(parseInt(e.target.value, 10))}
                        className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer mt-3.5 accent-blue-600"
                      />
                    </div>
                  )}
                </div>

                {/* Process Button */}
                <button
                  onClick={handleProcessImage}
                  className="btn-primary w-full text-xs py-2.5 flex items-center justify-center gap-1.5"
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Processing...
                    </>
                  ) : (
                    <>
                      Apply Resize & Compress
                    </>
                  )}
                </button>
              </div>

              {/* Preview block */}
              <div className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-950 border border-gray-205 dark:border-gray-850 rounded-xl relative">
                {resultUrl ? (
                  <div className="text-center space-y-4 w-full flex flex-col items-center">
                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-550 uppercase flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Compiled Image Output
                    </span>
                    
                    <div className="bg-white p-2 rounded-lg shadow-sm border border-gray-250 max-h-[160px] overflow-hidden flex items-center justify-center max-w-[80%]">
                      <img
                        src={resultUrl}
                        alt="Resized result"
                        className="object-contain max-h-[140px]"
                      />
                    </div>
                    
                    <div className="text-xs">
                      <span className="font-bold text-gray-800 dark:text-gray-200">File size: {resultSizeKb} KB</span>
                      <span className="text-[10px] text-gray-450 dark:text-gray-500 block mt-0.5">
                        ({width} x {height} px)
                      </span>
                    </div>

                    <button
                      onClick={handleDownload}
                      className="btn-primary text-xs px-4 py-2 flex items-center gap-1.5"
                    >
                      <Download className="w-4 h-4" /> Download Resized Image
                    </button>
                  </div>
                ) : (
                  <div className="text-center space-y-2 text-gray-400 py-12">
                    <ImageIcon className="w-12 h-12 stroke-[1.2] mx-auto opacity-50" />
                    <p className="text-xs">Set your variables on the left and click Apply to compile.</p>
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* Validation Errors */}
        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-lg text-rose-600 text-xs font-semibold flex items-center gap-2 dark:bg-rose-950/20 dark:border-rose-900/30">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

      </div>
    </ToolPageLayout>
  );
}
