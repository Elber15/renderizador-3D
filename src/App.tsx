import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Box, 
  Code2, 
  Download, 
  Layers, 
  Lightbulb, 
  Maximize2, 
  MessageSquare, 
  RefreshCw, 
  Settings, 
  Smartphone, 
  Zap 
} from 'lucide-react';
import { Button } from './components/ui/button';
import { Card, CardContent } from './components/ui/card';
import { Input } from './components/ui/input';
import { Textarea } from './components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Badge } from './components/ui/badge';
import { ScrollArea } from './components/ui/scroll-area';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from './components/ui/select';
import { Slider } from './components/ui/slider';
import { Switch } from './components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './components/ui/tooltip';
import { ScenePreview } from './components/ScenePreview';
import { ARScene } from './types';
import { generateSceneFromPrompt } from './services/aiService';
import { generateThreeJS, generateUnityCSharp, generateBabylonJS } from './lib/generators';

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentScene, setCurrentScene] = useState<ARScene | null>(null);
  const [activeCodeTab, setActiveCodeTab] = useState('unity');

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const scene = await generateSceneFromPrompt(prompt);
      setCurrentScene(scene);
    } catch (error) {
      console.error("Generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadCode = (type: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ARForge_Scene_${type === 'unity' ? 'Unity.cs' : type === 'three' ? 'Three.js' : 'Babylon.js'}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div id="app-root" className="h-screen w-full bg-[#08090a] text-slate-200 font-sans flex flex-col overflow-hidden select-none selection:bg-blue-500/30">
      {/* Top Navigation Bar */}
      <nav id="main-nav" className="h-14 border-b border-white/10 bg-[#0f1115] flex items-center justify-between px-6 shrink-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]">A</div>
          <span className="font-semibold tracking-wider text-sm uppercase opacity-90">AXIS AR Architect</span>
          <div className="h-4 w-[1px] bg-white/20 mx-2"></div>
          <span className="text-xs text-slate-400 italic">
            {currentScene ? `Project: ${currentScene.name.replace(/\s+/g, '_')}` : 'Project: New_Environment_01'}
          </span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex bg-black/40 rounded-lg p-1 border border-white/5">
            <button className="px-3 py-1 text-[10px] uppercase font-bold bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded">Editor</button>
            <button className="px-3 py-1 text-[10px] uppercase font-bold text-slate-500 hover:text-slate-300 transition-colors">Nodes</button>
            <div className="w-[1px] h-3 bg-white/10 self-center mx-1"></div>
            <button className="px-3 py-1 text-[10px] uppercase font-bold text-slate-500 hover:text-slate-300 transition-colors">Settings</button>
          </div>
          <Button 
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-1.5 h-auto rounded-md text-xs font-bold transition-all shadow-[0_0_20px_rgba(37,99,235,0.2)] disabled:opacity-50"
          >
            {isGenerating ? <RefreshCw className="w-3 h-3 animate-spin mr-2" /> : <Zap className="w-3 h-3 mr-2" />}
            {isGenerating ? "FORGING..." : "FORGE SCENE"}
          </Button>
        </div>
      </nav>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Scene Hierarchy & Input */}
        <aside className="w-64 border-r border-white/10 bg-[#0c0e12] flex flex-col shrink-0">
          <div className="p-4 flex flex-col gap-6 h-full">
            <div>
              <h3 className="text-[10px] uppercase tracking-widest text-blue-400 font-bold mb-4 flex items-center gap-2">
                <Zap className="w-3 h-3 fill-current" />
                AI Spatial Architect
              </h3>
              <Textarea 
                placeholder="Describe tu escena AR (ej: Una estación espacial con luces neón y módulos hexagonales)..."
                className="bg-black/40 border-white/10 min-h-[140px] text-xs leading-relaxed focus:border-blue-500/40 focus:ring-0 transition-all resize-none mb-4"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              
              <div className="flex flex-wrap gap-2 mb-4">
                {[
                  "Laboratorio Sci-Fi",
                  "Bosque Low-Poly",
                  "Ciudad Cyberpunk",
                  "Sala Zen"
                ].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setPrompt(`Genera un ${tag.toLowerCase()} detallado con iluminación ambiental y materiales realistas.`)}
                    className="text-[9px] px-2 py-1 bg-white/5 border border-white/10 rounded hover:bg-blue-500/10 hover:border-blue-500/30 transition-all text-slate-400 hover:text-blue-400"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <p className="text-[10px] text-slate-500 italic leading-snug mb-4">
                La IA procesará tu solicitud y generará la geometría, luces y código en segundos.
              </p>
            </div>

            <div className="flex-1 flex flex-col min-h-0">
              <h3 className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-4 flex items-center justify-between">
                Hierarchy
                <span className="text-[9px] opacity-50 font-mono">[{currentScene?.objects.length || 0}]</span>
              </h3>
              <ScrollArea className="flex-1 -mx-2 px-2">
                <ul className="text-[11px] space-y-1.5">
                  <li className="flex items-center gap-2 text-blue-400 group cursor-pointer">
                    <span className="opacity-50 transition-transform group-hover:translate-x-0.5">▼</span>
                    <Box className="w-3 h-3" />
                    <span className="font-medium tracking-tight">Global_Scene_Root</span>
                  </li>
                  {currentScene?.objects.map((obj) => (
                    <li key={obj.id} className="flex items-center gap-2 pl-4 text-slate-400 hover:text-slate-200 cursor-pointer transition-colors group">
                      <div className="w-1.5 h-1.5 rounded-full border border-white/20 group-hover:border-blue-500/50" style={{ backgroundColor: obj.material.color }} />
                      <span className="truncate">{obj.name}</span>
                    </li>
                  ))}
                  <li className="flex items-center gap-2 pl-4 text-slate-600 hover:text-slate-400 cursor-pointer transition-colors italic">
                    <span>+</span>
                    <span>Add Element...</span>
                  </li>
                </ul>
              </ScrollArea>
            </div>

            <div className="mt-auto">
              <div className="p-3 bg-white/5 rounded-lg border border-white/10 hover:border-blue-500/20 transition-all group">
                <div className="text-[10px] uppercase text-slate-500 font-bold mb-1">Engine Core</div>
                <div className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                  {activeCodeTab === 'unity' ? 'Unity URP 14.x' : activeCodeTab === 'three' ? 'Three.js WebGL' : 'Babylon.js 6.x'}
                  <Settings className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Central Viewport */}
        <main className="flex-1 relative bg-black overflow-hidden group">
          {/* Diagnostic Overlay HUD */}
          <div className="absolute top-6 left-6 z-10 p-5 bg-black/60 backdrop-blur-xl border border-white/10 rounded-xl max-w-sm shadow-2xl overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/40 to-transparent"></div>
            <div className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
              Scene Parameters
            </div>
            <p className="text-sm text-slate-200 leading-relaxed font-light">
              {currentScene ? currentScene.description : (prompt ? `"${prompt}"` : "Awaiting architectural directives from the operator...")}
            </p>
            {isGenerating && (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-slate-500 uppercase tracking-tighter italic">Compiling Voxels...</span>
                  <span className="text-[9px] text-blue-400 font-mono">LOADING</span>
                </div>
                <div className="w-full h-[2px] bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ x: "-100%" }}
                    animate={{ x: "0%" }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    className="h-full bg-blue-500 w-1/3"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Rendering Stats Overlay */}
          <div className="absolute top-6 right-6 z-10 text-right space-y-1">
            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider backdrop-blur-sm bg-black/20 px-2 py-0.5 rounded">60.0 FPS | 1.2M Poly</div>
            <div className="text-[10px] font-mono text-slate-600 uppercase tracking-wider">Draw Calls: {currentScene?.objects.length ? (currentScene.objects.length * 2 + 3) : 0}</div>
          </div>

          {/* Viewport Gizmo Controls */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
            <div className="p-1 bg-[#0f1115]/90 backdrop-blur-lg border border-white/10 rounded-xl shadow-2xl flex gap-1">
              <button className="w-10 h-10 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center transition-all hover:bg-blue-600/30">
                <Maximize2 className="w-4 h-4" />
              </button>
              <button className="w-10 h-10 rounded-lg bg-white/5 text-slate-400 hover:text-slate-200 hover:bg-white/10 flex items-center justify-center transition-all">
                <RefreshCw className="w-4 h-4" />
              </button>
              <div className="w-[1px] h-6 bg-white/10 self-center mx-1"></div>
              <button className="w-10 h-10 rounded-lg bg-white/5 text-slate-400 hover:text-slate-200 hover:bg-white/10 flex items-center justify-center transition-all">
                <Box className="w-4 h-4" />
              </button>
              <button className="w-10 h-10 rounded-lg bg-white/5 text-slate-400 hover:text-slate-200 hover:bg-white/10 flex items-center justify-center transition-all">
                <Lightbulb className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Crosshair / Center Indicator */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
            <div className="w-64 h-64 border border-white/5 rounded-full"></div>
            <div className="absolute w-24 h-[1px] bg-blue-500/40"></div>
            <div className="absolute w-[1px] h-24 bg-blue-500/40"></div>
            <div className="w-2 h-2 rounded-full bg-blue-500/60 shadow-[0_0_10px_rgba(59,130,246,0.8)]"></div>
          </div>

          <ScenePreview scene={currentScene} />
        </main>

        {/* Right Sidebar: Implementation & Export */}
        <aside className="w-80 border-l border-white/10 bg-[#0c0e12] flex flex-col shrink-0">
          <div className="p-5 border-b border-white/5">
            <h3 className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-4">Export Protocol</h3>
            <div className="space-y-4">
              <div>
                <label className="text-[9px] text-slate-400 block mb-1.5 uppercase font-bold tracking-tighter">Target Engine</label>
                <Select value={activeCodeTab} onValueChange={setActiveCodeTab}>
                  <SelectTrigger className="w-full bg-black/40 border-white/10 h-9 text-xs text-slate-200 uppercase tracking-wider">
                    <SelectValue placeholder="Engine" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0f1115] border-white/10 text-slate-200">
                    <SelectItem value="unity">Unity (C#)</SelectItem>
                    <SelectItem value="three">Three.js (JS)</SelectItem>
                    <SelectItem value="babylon">Babylon.js (JS)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2 border-blue-500/20 bg-blue-500/5 text-blue-400 hover:bg-blue-500/10">
                  <Box className="w-4 h-4 opacity-50" />
                  <span className="text-[9px] font-bold uppercase tracking-wider">PBR Standard</span>
                </Button>
                <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2 border-white/5 bg-white/5 text-slate-500 hover:text-slate-300">
                  <Smartphone className="w-4 h-4 opacity-50" />
                  <span className="text-[9px] font-bold uppercase tracking-wider">Mobile Lit</span>
                </Button>
              </div>
            </div>
          </div>

          <div className="p-5 flex-1 flex flex-col min-h-0">
            <h3 className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-4 flex items-center justify-between">
              Source Implementation
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Code2 className="w-3 h-3 opacity-40 hover:opacity-100 transition-opacity" />
                  </TooltipTrigger>
                  <TooltipContent bg-slate-800 text-white border-0>
                    <p className="text-[10px]">Production-ready export code</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </h3>
            <div className="flex-1 bg-black/40 rounded border border-white/5 font-mono text-[11px] leading-relaxed relative overflow-hidden group">
              <div className="absolute top-2 right-2 text-[8px] uppercase text-white/20 font-bold">
                {activeCodeTab === 'unity' ? 'C# UNITY 2023.2' : activeCodeTab === 'three' ? 'THREE.JS / ES6' : 'BABYLON.JS / WEB'}
              </div>
              <ScrollArea className="h-full p-4">
                <pre className="text-blue-300/90 [text-shadow:0_0_8px_rgba(59,130,246,0.2)]">
                  {currentScene ? (
                    activeCodeTab === 'unity' ? generateUnityCSharp(currentScene) : 
                    activeCodeTab === 'three' ? generateThreeJS(currentScene) : 
                    generateBabylonJS(currentScene)
                  ) : (
                    <span className="text-slate-700 italic">// Awaiting scene blueprint for source generation...</span>
                  )}
                </pre>
              </ScrollArea>
              <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
            </div>
          </div>

          <div className="p-5 mt-auto">
            <Button 
              className="w-full py-6 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-bold tracking-widest text-white transition-all group"
              onClick={() => {
                if (!currentScene) return;
                const content = activeCodeTab === 'unity' ? generateUnityCSharp(currentScene) : 
                                activeCodeTab === 'three' ? generateThreeJS(currentScene) : 
                                generateBabylonJS(currentScene);
                downloadCode(activeCodeTab, content);
              }}
              disabled={!currentScene}
            >
              <Download className="mr-2 w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
              DOWNLOAD SOURCE ZIP
            </Button>
          </div>
        </aside>
      </div>

      {/* Bottom Status Bar */}
      <footer className="h-8 border-t border-white/10 bg-[#090b0d] flex items-center justify-between px-6 shrink-0 z-50">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2 text-[10px] text-green-500 opacity-80">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div> 
            Connection: Stable (3000)
          </span>
          <div className="w-[1px] h-3 bg-white/10"></div>
          <span className="text-[10px] text-slate-500 tracking-wide">
            Model: <span className="text-blue-400/70">Gemini-3-Flash-Spatial-Engine</span>
          </span>
        </div>
        <div className="text-[10px] text-slate-600 font-mono tracking-tighter">
          Engine: <span className="text-slate-400 uppercase">Universal Render Pipeline 14.0.10</span>
        </div>
      </footer>
    </div>
  );
}
