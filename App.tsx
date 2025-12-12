import React, { useState, useRef, useEffect } from 'react';
import HeartCanvas from './components/HeartCanvas';
import { generateCosmicPoem, editImage, generateVideo } from './services/geminiService';
import { HandState, CustomWindow } from './types';

// Augment window for API key handling
declare const window: CustomWindow;

const App: React.FC = () => {
  const [started, setStarted] = useState(false);
  const [name, setName] = useState('');
  const [poem, setPoem] = useState('');
  const [isReading, setIsReading] = useState(false);
  const [revealName, setRevealName] = useState(false);
  const [loadingPoem, setLoadingPoem] = useState(false);
  
  // Studio States
  const [showStudio, setShowStudio] = useState(false);
  const [apiKeyReady, setApiKeyReady] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check for API Key on mount
  useEffect(() => {
    const checkApiKey = async () => {
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setApiKeyReady(hasKey);
      } else {
        // Fallback for environments without the wrapper, assumes pre-injected key
        setApiKeyReady(true);
      }
    };
    checkApiKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      await window.aistudio.openSelectKey();
      // Assume success after closing dialog to mitigate race conditions
      setApiKeyReady(true);
    }
  };

  const handleStart = async () => {
    if (!apiKeyReady) {
      alert("Please select a paid API key first to enable the cosmic magic.");
      return;
    }
    if (!name.trim()) return alert("Please enter the name of your beloved.");
    try {
      await navigator.mediaDevices.getUserMedia({ video: true });
      setStarted(true);
    } catch (e) {
      alert("Camera access is required for the magic to work.");
      console.error(e);
    }
  };

  const speakPoem = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = 1.0;
      utterance.rate = 0.9;
      const voices = window.speechSynthesis.getVoices();
      const softVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Samantha'));
      if (softVoice) utterance.voice = softVoice;
      
      window.speechSynthesis.speak(utterance);
      setIsReading(true);
      utterance.onend = () => setIsReading(false);
    }
  };

  const handleHeartFormed = () => {
    if (!revealName) {
      setRevealName(true);
    }
  };

  const handleReadStars = async () => {
    setLoadingPoem(true);
    const text = await generateCosmicPoem(name);
    setPoem(text);
    setLoadingPoem(false);
    speakPoem(text);
  };

  // Studio Functions
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleEditImage = async () => {
    if (!selectedImage || !editPrompt) return;
    setIsProcessing(true);
    setProcessingStatus('Consulting the stars to reshape reality...');
    try {
      const newImage = await editImage(selectedImage, editPrompt);
      setSelectedImage(newImage);
      setEditPrompt('');
    } catch (e) {
      console.error(e);
      alert('The stars were misaligned. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!selectedImage) return;
    if (!apiKeyReady) {
       await handleSelectKey();
    }
    setIsProcessing(true);
    setProcessingStatus('Weaving time and light (this may take a moment)...');
    try {
      const videoUrl = await generateVideo(selectedImage);
      setGeneratedVideoUrl(videoUrl);
    } catch (e) {
      console.error(e);
      alert('Failed to animate the cosmos. Ensure you have a valid paid key.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!apiKeyReady && !started) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-black text-white p-6">
        <h1 className="text-4xl font-bold mb-6 text-center font-['Ma_Shan_Zheng']">Cosmic Cupid</h1>
        <p className="mb-8 text-center max-w-md text-gray-300">To experience the cosmic magic and generate videos, please select a valid Google Cloud Project API Key.</p>
        <button 
          onClick={handleSelectKey}
          className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg text-xl font-bold hover:scale-105 transition-transform"
        >
          Select API Key
        </button>
        <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="mt-4 text-sm text-gray-400 hover:text-white underline">
          Learn about billing requirements
        </a>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden text-white select-none font-['Ma_Shan_Zheng']">
      
      {/* Hidden Video for MediaPipe */}
      <video ref={videoRef} className="hidden" playsInline autoPlay muted />

      {/* Particle Canvas Layer */}
      {started && (
        <HeartCanvas 
          isActive={started} 
          videoRef={videoRef} 
          onHeartFormed={handleHeartFormed}
          onStateChange={(state) => {}}
        />
      )}

      {/* Studio Overlay */}
      {showStudio && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-lg flex items-center justify-center p-4">
          <div className="bg-[#1a0b2e] border border-pink-500/30 w-full max-w-4xl h-[90vh] rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-fade-in relative">
            <button 
              onClick={() => setShowStudio(false)}
              className="absolute top-4 right-4 text-white/50 hover:text-white z-10"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
            
            <div className="p-6 border-b border-white/10">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
                Cosmic Studio
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col md:flex-row gap-8">
              {/* Left Panel: Image */}
              <div className="flex-1 flex flex-col gap-4">
                <div className="aspect-video bg-black/50 rounded-xl border border-white/10 flex items-center justify-center overflow-hidden relative group">
                  {selectedImage ? (
                    <img src={selectedImage} alt="Cosmic Canvas" className="w-full h-full object-contain" />
                  ) : (
                    <div className="text-center text-white/30">
                      <p>No image selected</p>
                    </div>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleImageUpload} 
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="px-6 py-2 bg-white/20 hover:bg-white/30 rounded-full backdrop-blur-md"
                    >
                      {selectedImage ? 'Change Image' : 'Upload Photo'}
                    </button>
                  </div>
                </div>

                {/* Processing Status */}
                {isProcessing && (
                  <div className="p-4 bg-purple-900/20 rounded-lg border border-purple-500/30 text-center animate-pulse text-purple-200">
                    {processingStatus}
                  </div>
                )}
                
                {/* Video Result */}
                {generatedVideoUrl && !isProcessing && (
                  <div className="mt-4">
                    <h3 className="text-xl mb-2 text-pink-200">Cosmic Animation</h3>
                    <video src={generatedVideoUrl} controls className="w-full rounded-lg border border-pink-500/30" />
                  </div>
                )}
              </div>

              {/* Right Panel: Controls */}
              <div className="w-full md:w-80 flex flex-col gap-8">
                {/* Edit Section */}
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-purple-200 flex items-center gap-2">
                    <span className="material-icons">✨</span> Magic Edit
                  </h3>
                  <p className="text-sm text-gray-400">Transform your image with the power of Nano Banana.</p>
                  <textarea 
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder='e.g., "Add a retro filter", "Make it snowy"'
                    className="w-full bg-black/30 border border-white/20 rounded-lg p-3 text-sm focus:border-pink-400 focus:outline-none resize-none h-24"
                  />
                  <button 
                    onClick={handleEditImage}
                    disabled={!selectedImage || !editPrompt || isProcessing}
                    className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg font-semibold disabled:opacity-50 hover:shadow-lg hover:shadow-purple-500/20 transition-all"
                  >
                    Apply Magic
                  </button>
                </div>

                <div className="w-full h-px bg-white/10" />

                {/* Video Section */}
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-pink-200 flex items-center gap-2">
                     🎬 Animate (Veo)
                  </h3>
                  <p className="text-sm text-gray-400">Bring your cosmic creation to life.</p>
                  <button 
                    onClick={handleGenerateVideo}
                    disabled={!selectedImage || isProcessing}
                    className="w-full py-3 bg-gradient-to-r from-pink-600 to-orange-600 rounded-lg font-semibold disabled:opacity-50 hover:shadow-lg hover:shadow-pink-500/20 transition-all"
                  >
                    Generate Video
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main UI Overlay */}
      <div className="relative z-20 flex flex-col items-center justify-center h-full w-full pointer-events-none">
        
        {/* Studio Toggle Button */}
        {started && (
          <button 
            onClick={() => setShowStudio(true)}
            className="pointer-events-auto absolute top-4 right-4 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full border border-white/20 transition-all hover:scale-110 z-50 group"
          >
            <span className="text-2xl">🎨</span>
            <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-black/80 px-3 py-1 rounded text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
              Open Studio
            </div>
          </button>
        )}
        
        {/* Intro Screen */}
        {!started && (
          <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20 shadow-2xl pointer-events-auto flex flex-col items-center gap-6 animate-fade-in max-w-md w-full mx-4">
            <h1 className="text-6xl font-bold text-center bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent drop-shadow-lg">
              Cosmic Cupid
            </h1>
            <p className="text-xl text-center text-gray-200">
              Reveal the romance written in the stars.
            </p>
            
            <input
              type="text"
              placeholder="Enter beloved's name..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-black/30 border border-white/30 rounded-lg text-center text-2xl text-pink-200 placeholder-pink-200/50 focus:outline-none focus:border-pink-400 focus:ring-1 focus:ring-pink-400 transition-all"
            />

            <button
              onClick={handleStart}
              className="w-full px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg text-xl font-semibold shadow-lg hover:shadow-pink-500/30 transform hover:scale-105 transition-all duration-300"
            >
              Start Experience
            </button>
          </div>
        )}

        {/* Experience HUD */}
        {started && (
          <>
            {!revealName && (
              <div className="absolute top-10 text-center animate-pulse">
                <p className="text-2xl text-purple-200 drop-shadow-md">
                  Hold your hand open to disperse the stars...
                </p>
                <p className="text-2xl text-pink-200 mt-2 font-bold drop-shadow-md">
                  Close your fist to capture their heart.
                </p>
              </div>
            )}

            {revealName && (
              <div className="absolute top-[60%] flex flex-col items-center animate-bounce-gentle">
                <h2 className="text-6xl md:text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-pink-400 drop-shadow-[0_0_15px_rgba(255,105,180,0.8)] mb-8">
                  {name}
                </h2>
                
                {!poem && !loadingPoem && (
                  <button
                    onClick={handleReadStars}
                    className="pointer-events-auto px-8 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 rounded-full text-2xl shadow-[0_0_20px_rgba(255,255,255,0.2)] transition-all hover:scale-110 flex items-center gap-2"
                  >
                    <span>✨</span> Read the Stars
                  </button>
                )}

                {loadingPoem && (
                   <div className="text-xl text-purple-300 animate-pulse">
                     Consulting the cosmos...
                   </div>
                )}
              </div>
            )}

            {poem && (
              <div className="absolute bottom-10 w-full max-w-3xl px-6 pointer-events-auto">
                <div className="bg-black/40 backdrop-blur-xl p-8 rounded-2xl border border-pink-500/30 text-center shadow-[0_0_50px_rgba(128,0,128,0.4)]">
                  <p className="text-3xl md:text-4xl text-pink-100 leading-relaxed italic drop-shadow-md">
                    "{poem}"
                  </p>
                  {isReading && (
                    <div className="mt-4 flex justify-center gap-1">
                      {[1,2,3].map(i => (
                        <div key={i} className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: `${i*0.1}s`}}/>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
      
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/40 via-[#050011] to-black z-0" />
    </div>
  );
};

export default App;