"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { Camera, CheckCircle2 } from "lucide-react";
import MessagingSidebar from "./MessagingSidebar";

/**
 * CHALLENGE: SCAN ENHANCEMENT
 * 
 * Your goal is to improve the User Experience of the Scanning Flow.
 * 1. Implement a Visual Guidance Overlay (e.g., a circle or mouth outline) on the video feed.
 * 2. Add real-time feedback to the user (e.g., "Face not centered", "Move closer").
 * 3. Ensure the UI feels premium and responsive.
 */

export default function ScanningFlow() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const guideRef = useRef<HTMLDivElement>(null);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const [camReady, setCamReady] = useState(false);
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  const VIEWS = [
    { label: "Front View", instruction: "Smile and look straight at the camera." },
    { label: "Left View", instruction: "Turn your head to the left." },
    { label: "Right View", instruction: "Turn your head to the right." },
    { label: "Upper Teeth", instruction: "Tilt your head back and open wide." },
    { label: "Lower Teeth", instruction: "Tilt your head down and open wide." },
  ];

  // Initialize Camera
  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCamReady(true);
        }
      } catch (err) {
        console.error("Camera access denied", err);
      }
    }
    startCamera();

    return () => {
      if(videoRef.current && videoRef.current.srcObject){
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(tracks => tracks.stop());
      }
    }
  }, []);

  useEffect(() => {
    if(currentStep >= 5) return;
    
    let testStabilityScore = 0;

    const stabilityCheck = setInterval(() => {
      if(!guideRef.current) return;

      if(!guideRef.current || !feedbackRef.current) return;

      if(testStabilityScore < 0.85){
        testStabilityScore += 0.15;
      }

      guideRef.current.classList.remove('border-red-500', 'border-amber-500', 'border-green-500');
      feedbackRef.current.classList.remove('text-red-400', 'text-amber-400', 'text-green-400');

      if(testStabilityScore > 0.7){
        guideRef.current.classList.add('border-green-500');
        feedbackRef.current.innerText = "Perfect! Hold still.";
        feedbackRef.current.classList.add('text-green-400');
      }else if (testStabilityScore > 0.4){
        guideRef.current.classList.add('border-amber-500');
        feedbackRef.current.innerText = "Almost there, hold steady...";
        feedbackRef.current.classList.add('text-amber-400');
      }else{
        guideRef.current.classList.add('border-red-500');
        feedbackRef.current.innerText = "Try moving closer, facing center and align your teeth!";
        feedbackRef.current.classList.add('text-red-400');
      }
    }, 1000)

    return () => clearInterval(stabilityCheck);
  }, [currentStep]);

  useEffect(() => {
    if (currentStep === 5) {
      fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          scanId: `scan_${Date.now()}`, 
          status: 'completed' 
        })
      })
      .then(res => res.json())
      .then(data => console.log("Notification Response:", data))
      .catch(console.error);
    }
  }, [currentStep]);

  const handleCapture = useCallback(() => {
    // Boilerplate logic for capturing a frame from the video feed
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      const dataUrl = canvas.toDataURL("image/jpeg");
      setCapturedImages((prev) => [...prev, dataUrl]);
      setCurrentStep((prev) => prev + 1);
    }
  }, []);

  return (
    <div className="flex flex-col items-center bg-black min-h-screen text-white">
      {/* Header */}
      <div className="p-4 w-full bg-zinc-900 border-b border-zinc-800 flex justify-between">
        <h1 className="font-bold text-blue-400">DentalScan AI</h1>
        {currentStep < 5 && <span className="text-xs text-zinc-500">Step {currentStep + 1}/5</span>}
      </div>

      {/* Main Viewport */}
      <div className="relative w-full max-w-md aspect-[3/4] bg-zinc-950 overflow-hidden flex items-center justify-center">
        {currentStep < 5 ? (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover grayscale opacity-80" 
            />
            
            {/* TODO: Implement the Guidance Overlay here */}
            <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
              <div 
                ref={guideRef} 
                className="w-64 h-64 md:w-72 md:h-72 border-4 border-dashed rounded-full transition-colors duration-300 shadow-[0_0_0_9999px_rgba(0,0,0,0.7)]" 
              />
            </div>

            {/* Instruction Overlay */}
            <div className="absolute bottom-10 z-20 left-0 right-0 p-6 bg-gradient-to-t from-black to-transparent flex flex-col items-center gap-3">
                 <p ref={feedbackRef} className="text-sm font-medium transition-colors duration-300">
                    Photo Feedback
                 </p>
              <p className="text-sm font-medium">{VIEWS[currentStep].instruction}</p>
            </div>
          </>
        ) : (
          <div className="text-center p-6 z-20 w-full flex flex-col items-center">
            <CheckCircle2 size={48} className="text-green-500 mx-auto mb-2" />
            <h2 className="text-xl font-bold">Scan Complete</h2>
            <p className="text-zinc-400 mt-1 text-sm">Results uploaded to your clinic.</p>
            
            {/* Injecting our Messaging Sidebar here! */}
            <MessagingSidebar threadId="thread_12345" />
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-10 w-full flex justify-center">
        {currentStep < 5 && (
          <button
            onClick={handleCapture}
            className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center active:scale-90 transition-transform"
          >
            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center">
               <Camera className="text-black" />
            </div>
          </button>
        )}
      </div>

      {/* Thumbnails */}
      <div className="flex gap-2 p-4 overflow-x-auto w-full">
        {VIEWS.map((v, i) => (
          <div 
            key={i} 
            className={`w-16 h-20 rounded border-2 shrink-0 ${i === currentStep ? 'border-blue-500 bg-blue-500/10' : 'border-zinc-800'}`}
          >
            {capturedImages[i] ? (
               <img src={capturedImages[i]} className="w-full h-full object-cover" />
            ) : (
               <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-700">{i+1}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
