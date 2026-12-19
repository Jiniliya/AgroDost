/**
 * AgroDost 2.0 — Real Multimodal AI Leaf & Crop Health Scanner
 * Supports live device camera capture, drag-and-drop upload, image validation,
 * real Gemini 4 visual analysis via /api/leaf-scan, honest uncertainty reporting,
 * and one-click saving to Farm Memory.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  ScanLine,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Stethoscope,
  RefreshCw,
  BookMarked,
  Info,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { findLanguage } from '../../data/languagesData';
import { LeafScanResult } from '../../types';
import { VISUAL_ASSETS } from '../../data/visualAssets';
import { PageHeader, StatusBadge } from '../ui/AgroUI';

export const LeafScannerView: React.FC = () => {
  const { language, setActiveTab, addFarmMemory, addToast } = useApp();
  const activeLang = findLanguage(language);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedMime, setSelectedMime] = useState<string>('image/jpeg');
  const [cropHint, setCropHint] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<LeafScanResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [savedToMemory, setSavedToMemory] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

useEffect(() => {
  if (!isCameraOpen) return;

  const video = videoRef.current;
  const stream = streamRef.current;

  if (!video || !stream) return;

  video.srcObject = stream;

  video.onloadedmetadata = () => {
    video.play().catch((error) => {
      console.error('Camera preview playback error:', error);
      setCameraError('Camera opened, but video preview could not start.');
    });
  };

  return () => {
    video.onloadedmetadata = null;
  };
}, [isCameraOpen]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  

  
const startCamera = async () => {
  setCameraError(null);
  setErrorMsg(null);

  if (!navigator.mediaDevices?.getUserMedia) {
    setCameraError(
      'Camera access is not supported in this browser. Please upload a photo instead.'
    );
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
    });

    streamRef.current = stream;
    setIsCameraOpen(true);

  } catch (error) {
    console.error('Camera access error:', error);

    setCameraError(
      'Could not access camera. Please check browser permissions or upload an image.'
    );
  }
};

const captureFromCamera = () => {
  const video = videoRef.current;

  if (!video || video.readyState < 2 || !video.videoWidth) {
    setCameraError('Camera is not ready yet. Please wait a moment and try again.');
    return;
  }

  const canvas = document.createElement('canvas');

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext('2d');

  if (!ctx) {
    setCameraError('Could not capture the camera image. Please try again.');
    return;
  }

  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.88);

  setSelectedImage(dataUrl);
  setSelectedMime('image/jpeg');
  setResult(null);
  setErrorMsg(null);
  setSavedToMemory(false);

  stopCamera();
};

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type.toLowerCase())) {
      setErrorMsg('Please select a JPG, PNG, or WebP photograph of the affected leaf.');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setErrorMsg('Image exceeds 6 MB. Please choose a smaller or cropped close-up photo.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedImage(reader.result);
        setSelectedMime(file.type === 'image/jpg' ? 'image/jpeg' : file.type);
        setResult(null);
        setErrorMsg(null);
        setSavedToMemory(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!selectedImage || isScanning) return;
    setIsScanning(true);
    setErrorMsg(null);
    setResult(null);
    setSavedToMemory(false);

    try {
      const resp = await fetch('/api/leaf-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: selectedImage,
          mimeType: selectedMime,
          cropHint: cropHint.trim(),
          language: `${activeLang.name} (${activeLang.nativeName})`,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        setErrorMsg(
          data.error ||
            'Could not analyze the leaf image right now. Try a clearer photo or open the Symptom-Based Disease Diagnostic tool.'
        );
        return;
      }
      setResult(data.result);
    } catch {
      setErrorMsg(
        'Network error while connecting to the visual analysis service. You can still use the offline Symptom-Based Disease Diagnostic module.'
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleSaveToMemory = () => {
    if (!result || savedToMemory) return;
    addFarmMemory({
      date: new Date().toISOString().slice(0, 10),
      category: 'Disease Symptom',
      cropName: result.identifiedCrop || cropHint || 'Crop Plot',
      title: `Leaf Scan: ${result.possibleCondition}`,
      details: `${result.visibleSymptoms.join('; ')}. Next steps: ${result.suggestedNextSteps.slice(0, 2).join('; ')}`,
      sourceModule: 'Leaf Scanner',
    });
    setSavedToMemory(true);
    addToast('Saved to Farm Memory', 'Visual leaf screening observation recorded.', 'success');
  };

  const severityVariant = (sev?: LeafScanResult['severityAssessment']) => {
    if (sev === 'Severe / Urgent') return 'danger';
    if (sev === 'Moderate') return 'warning';
    if (sev === 'Low / Early') return 'success';
    return 'neutral';
  };

  return (
    <div className="space-y-6">
      <PageHeader
        category="AI Visual Screening"
        title="Crop & Leaf Health Scanner"
        subtitle="Capture or upload a clear daylight close-up of a plant leaf for preliminary visual symptom screening and safe next steps."
        icon={<Camera className="w-5 h-5" />}
        image={VISUAL_ASSETS.cropFields}
        imageAlt="Healthy green agricultural crop leaves"
        actions={
          <button
            type="button"
            onClick={() => setActiveTab('disease-diagnostic')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-semibold backdrop-blur-xs cursor-pointer"
          >
            <Stethoscope className="w-4 h-4 text-[#B5D957]" />
            <span>Offline Symptom Checker</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Capture & Upload Panel */}
        <section className="lg:col-span-5 agro-card p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-[#202820]">1. Capture or Upload Leaf Photo</h2>
            <p className="text-xs text-[#778477] mt-0.5">
              Use natural daylight and hold the camera 15–25 cm from the affected leaf surface.
            </p>
          </div>

          {isCameraOpen ? (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-[4/3]">
                <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={stopCamera}
                  aria-label="Close camera"
                  className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <button type="button" onClick={captureFromCamera} className="agro-btn-primary w-full">
                <Camera className="w-4 h-4" />
                <span>Capture Leaf Photograph</span>
              </button>
            </div>
          ) : selectedImage ? (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden border border-[#E5EAE2] bg-[#F7F8EF] aspect-[4/3]">
                <img
                  src={selectedImage}
                  alt="Uploaded leaf sample preview"
                  className="w-full h-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedImage(null);
                    setResult(null);
                    setErrorMsg(null);
                  }}
                  aria-label="Remove selected photo"
                  className="absolute top-3 right-3 p-1.5 rounded-full bg-white/90 text-[#202820] border border-[#E5EAE2] hover:bg-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileSelected(e.dataTransfer.files?.[0]);
              }}
              className="rounded-2xl border-2 border-dashed border-[#C7D8C2] bg-[#F7F8EF]/80 p-6 sm:p-8 text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#E6F0DF] text-[#176B45] mx-auto flex items-center justify-center">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#202820]">Drop a leaf photograph here</p>
                <p className="text-xs text-[#778477] mt-1">JPG, PNG or WebP · Max 6 MB</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="agro-btn-primary text-xs"
                >
                  <Upload className="w-4 h-4" />
                  <span>Choose Image</span>
                </button>
                <button type="button" onClick={startCamera} className="agro-btn-secondary text-xs">
                  <Camera className="w-4 h-4" />
                  <span>Open Camera</span>
                </button>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleFileSelected(e.target.files?.[0])}
          />

          {cameraError && (
            <p className="text-xs text-[#8F5900] bg-[#FFF5D9] px-3 py-2 rounded-xl">{cameraError}</p>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#516051] mb-1">
              Crop Name Hint (Optional — improves accuracy)
            </label>
            <input
              type="text"
              value={cropHint}
              onChange={(e) => setCropHint(e.target.value)}
              placeholder="e.g., Tomato, Wheat, Cotton, Paddy"
              className="agro-input"
            />
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!selectedImage || isScanning}
            className="agro-btn-primary w-full py-3 disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {isScanning ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Analyzing Leaf Image...</span>
              </>
            ) : (
              <>
                <ScanLine className="w-4 h-4" />
                <span>Run Visual Screening</span>
              </>
            )}
          </button>

          <div className="rounded-xl bg-[#F7F8EF] border border-[#E5EAE2] p-3.5 text-xs text-[#516051] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#176B45] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Visual photo screening provides preliminary guidance only. It does not fabricate confidence scores and cannot replace laboratory or KVK agronomist confirmation.
            </p>
          </div>
        </section>

        {/* Right: Structured Screening Result Panel */}
        <section className="lg:col-span-7 agro-card p-5 sm:p-6">
          <h2 className="text-base font-bold text-[#202820] mb-4">2. Screening Observations & Next Steps</h2>

          {errorMsg && (
            <div className="rounded-2xl border border-[#F3C5C5] bg-[#FDECEC] p-4 space-y-3">
              <div className="flex items-start gap-2.5 text-[#B42318]">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold">Visual Analysis Unavailable</p>
                  <p className="text-xs mt-1 leading-relaxed">{errorMsg}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('disease-diagnostic')}
                className="agro-btn-secondary text-xs"
              >
                <Stethoscope className="w-4 h-4" />
                <span>Open Offline Symptom Diagnostic Guide</span>
              </button>
            </div>
          )}

          {!result && !errorMsg && (
            <div className="rounded-2xl bg-[#F7F8EF] border border-[#E5EAE2] p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#E6F0DF] text-[#176B45] mx-auto flex items-center justify-center">
                <ScanLine className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#202820]">Ready for Leaf Inspection</h3>
              <p className="text-xs text-[#778477] max-w-md mx-auto leading-relaxed">
                Upload a sharp photograph of a symptomatic leaf and tap <strong>Run Visual Screening</strong>. AgroDost will examine spots, yellowing, curling, or lesions and suggest safe inspection steps.
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-5">
              {/* Top Summary Banner */}
              <div className="rounded-2xl border border-[#E5EAE2] bg-[#F7F8EF]/80 p-4 sm:p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StatusBadge variant={result.isClearPlantImage ? 'success' : 'warning'}>
                      {result.isClearPlantImage ? 'Plant Image Verified' : 'Unclear / Non-Plant Image'}
                    </StatusBadge>
                    <StatusBadge variant={severityVariant(result.severityAssessment)}>
                      Severity: {result.severityAssessment}
                    </StatusBadge>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveToMemory}
                    disabled={savedToMemory}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#176B45] hover:underline disabled:opacity-60 cursor-pointer"
                  >
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>{savedToMemory ? 'Saved to Farm Memory' : 'Save to Farm Memory'}</span>
                  </button>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#778477]">
                    Identified Crop: <strong className="text-[#202820]">{result.identifiedCrop}</strong>
                  </p>
                  <h3 className="text-lg font-extrabold text-[#123D2A] mt-0.5">
                    {result.possibleCondition}
                  </h3>
                  <p className="text-xs text-[#516051] mt-1">{result.imageQualityNote}</p>
                </div>
              </div>

              {/* Symptoms & Alternatives */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#E5EAE2] p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#176B45] mb-2">
                    Visible Symptoms Observed
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[#202820]">
                    {result.visibleSymptoms.map((s, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#66B84A] shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#E5EAE2] p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#8F5900] mb-2">
                    Alternative Explanations
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[#202820]">
                    {result.alternativeExplanations.map((alt, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Info className="w-3.5 h-3.5 text-[#F28C38] shrink-0 mt-0.5" />
                        <span>{alt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Next Steps & Prevention */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#E5EAE2] bg-white p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#123D2A] mb-2">
                    Suggested Safe Next Steps
                  </h4>
                  <ol className="space-y-1.5 text-xs text-[#202820] list-decimal list-inside">
                    {result.suggestedNextSteps.map((step, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-2xl border border-[#E5EAE2] bg-white p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#176B45] mb-2">
                    Preventive Field Hygiene
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[#202820] list-disc list-inside">
                    {result.preventiveMeasures.map((m, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Expert Consultation & Honest Disclaimer */}
              <div className="rounded-2xl bg-[#FFF5D9]/65 border border-[#F3D895] p-4 space-y-1.5 text-xs text-[#5A3D00]">
                <div className="flex items-center gap-1.5 font-bold">
                  <ShieldAlert className="w-4 h-4 text-[#8F5900]" />
                  <span>When to Consult an Expert / KVK</span>
                </div>
                <p className="leading-relaxed">{result.whenToConsultExpert}</p>
                <p className="text-[11px] opacity-90 pt-1 border-t border-[#F3D895]">
                  <strong>Uncertainty Note:</strong> {result.uncertaintyNote} · {result.disclaimer}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
