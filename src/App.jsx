import { useState, useRef, useEffect } from 'react';
import imageCompression from 'browser-image-compression'; 


function App() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl('');
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const onDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
  
  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type.startsWith('image/')) setFile(droppedFile);
      else setError('Por favor, sube un archivo de imagen válido.');
    }
  };

  const onFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) setFile(e.target.files[0]);
  };

  const handleAnalyze = async (e) => {
    if (e) e.preventDefault();
    if (!file) return;
    
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('https://web-production-0ac23.up.railway.app/api/v1/analyze-upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('¡Ups! Parece que no tenemos esa obra en nuestra base de datos. \n ¿Y si intentas con otra foto?.');
      const data = await response.json();
      setResult(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }

    const handleAnalyze = async (e) => {
  if (e) e.preventDefault();
  if (!file) return;
  
  setLoading(true);
  setError(null);

  try {
    // --- NUEVO: Configuración de compresión ---
    const options = {
      maxSizeMB: 1,          
      maxWidthOrHeight: 1920, 
      useWebWorker: true    
    };

    console.log(`Tamaño original: ${(file.size / 1024 / 1024).toFixed(2)} MB`);
    
    // Comprimimos el archivo antes de enviarlo
    const compressedFile = await imageCompression(file, options);
    
    console.log(`Tamaño comprimido: ${(compressedFile.size / 1024 / 1024).toFixed(2)} MB`);

    // Enviamos el archivo COMPRIMIDO en lugar del original
    const formData = new FormData();
    formData.append('file', compressedFile);

    const response = await fetch('https://web-production-0ac23.up.railway.app/api/v1/analyze-upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      // Intentamos leer el error detallado del backend
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Error en el servidor.');
    }

    const data = await response.json();
    setResult(data.data);

  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};
  };

  // Función para volver al estado inicial
// Función para volver al estado inicial
  const resetApp = () => {
    setFile(null);
    setResult(null);
    setError(null);
    
    // 1. Limpiamos el input oculto por si quieres subir exactamente la misma foto otra vez
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    // 2. ¡El truco de magia! Obligamos al navegador a volver arriba suavemente
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1a1a1a] via-background to-background text-primary font-sans relative">
      
      {/* ========================================== */}
      {/* PANTALLA DE CARGA (OVERLAY BLUR) */}
      {/* ========================================== */}
      {loading && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/60 backdrop-blur-xl animate-fade-in">
          <div className="flex flex-col items-center text-center">
            <h2 className="text-4xl md:text-5xl font-light tracking-widest text-white mb-4 animate-pulse">
              Analizando...
            </h2>
            <p className="text-muted text-lg font-light tracking-wide opacity-80">
              Esto sólo tomará unos segundos.
            </p>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* VISTA 1: INICIO (HERO + DROPZONE) */}
      {/* ========================================== */}
      {!result && (
        <div className="flex flex-col items-center justify-center min-h-screen py-20 px-6 animate-fade-in-up">
          <div className="max-w-4xl w-full text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 text-transparent bg-clip-text bg-gradient-to-r from-white to-white/50">
              ArtSniper <span className="font-light">Vision</span>
            </h1>
            <p className="text-muted text-lg md:text-xl max-w-2xl mx-auto font-light leading-relaxed">
              Sube una fotografía, un boceto o incluso una fotocopia de cualquier obra. Nuestra IA la identificará al instante, revelando su autor, significado y contexto histórico.
            </p>
          </div>

          <div className="max-w-2xl w-full">
            <div 
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => fileInputRef.current.click()}
              className={`relative overflow-hidden cursor-pointer flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-3xl transition-all duration-300 ${
                isDragging ? 'border-white bg-white/5 scale-[1.02]' : 'border-white/20 bg-surface/50 hover:border-white/50 hover:bg-surface'
              }`}
            >
              <input type="file" ref={fileInputRef} onChange={onFileSelect} accept="image/*" className="hidden" />
              
              {previewUrl ? (
                <div className="flex flex-col items-center">
                  <img src={previewUrl} alt="Preview" className="h-40 w-auto object-cover rounded-xl shadow-2xl mb-6 border border-white/10" />
                  <p className="text-primary font-medium mb-2">{file.name}</p>
                  <p className="text-muted text-sm">Haz clic o arrastra otra imagen para cambiarla</p>
                </div>
              ) : (
                <div className="flex flex-col items-center pointer-events-none">
                  <svg className={`w-12 h-12 mb-4 text-muted transition-transform duration-300 ${isDragging ? 'scale-110 text-white' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  <p className="text-lg font-medium text-primary mb-2">Arrastra tu obra de arte aquí</p>
                  <p className="text-muted text-sm">o haz clic para explorar tus archivos</p>
                </div>
              )}
            </div>

            {file && (
              <div className="flex justify-center mt-8 animate-fade-in-up">
                <button 
                  onClick={handleAnalyze}
                  className="bg-white text-black font-bold px-10 py-4 rounded-xl hover:bg-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_30px_rgba(255,255,255,0.15)]"
                >
                  Decodificar Obra
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-8 max-w-2xl w-full bg-red-500/10 border border-red-500/20 text-red-400 px-6 py-4 rounded-2xl flex items-center justify-center backdrop-blur-sm">
            <span className="font-medium text-center whitespace-pre-line">{error}</span>
            </div>
          )}
        </div>
      )}

      {/* ========================================== */}
      {/* VISTA 2: RESULTADOS (BENTO GRID) */}
      {/* ========================================== */}
      {result && !loading && (
        <div className="flex flex-col items-center w-full px-6 py-12 animate-fade-in-up">
          
          {/* Logo en la esquina superior izquierda (clicable para reiniciar) */}
          <div className="w-full max-w-7xl flex justify-start mb-12">
            <h1 
              onClick={resetApp}
              className="text-2xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-white/50 cursor-pointer hover:opacity-80 transition-opacity"
            >
              ArtSniper <span className="font-light">Vision</span>
            </h1>
          </div>

          {/* El Bento Grid */}
          <div className="max-w-7xl w-full flex flex-col md:flex-row gap-8 items-start">
            
            <div className="w-full md:w-[320px] lg:w-[380px] md:self-stretch flex-shrink-0 bg-surface/80 p-6 rounded-3xl border border-white/5 backdrop-blur-md sticky top-10">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500"></span> Obra Identificada
              </h2>
              <div className="w-full h-[300px] md:h-[calc(100%-2rem)] flex items-center justify-center bg-background rounded-xl overflow-hidden border border-white/10 p-2">
                <img src={previewUrl} alt="Obra de arte identificada" className="w-full h-full object-contain rounded-lg" />
              </div>
            </div>

            <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-3 auto-rows-min gap-6">
              <div className="md:col-span-3 bg-gradient-to-br from-surface to-surface/50 p-8 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted mb-3">Título y Autor</h2>
                <p className="text-3xl md:text-4xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                  {result.title}
                </p>
              </div>

              <div className="md:col-span-1 bg-surface/80 p-8 rounded-3xl border border-white/5 backdrop-blur-md">
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted mb-6">Técnica Original</h2>
                <ul className="flex flex-wrap gap-2">
                  {result.materials_detected.map((material, idx) => (
                    <li key={idx} className="bg-white/5 px-4 py-2 rounded-lg text-sm font-medium border border-white/10 text-primary/90">
                      {material}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:col-span-2 bg-surface/80 p-8 rounded-3xl border border-white/5 backdrop-blur-md">
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted mb-4">¿De qué se trata?</h2>
                <p className="text-lg leading-relaxed text-muted/90 font-light">{result.about_artwork}</p>
              </div>

              <div className="md:col-span-2 bg-surface/80 p-8 rounded-3xl border border-white/5 backdrop-blur-md">
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted mb-4">Contexto Histórico / Artístico</h2>
                <p className="text-lg leading-relaxed text-muted/90 font-light">{result.historical_context}</p>
              </div>

              <div className="md:col-span-1 bg-surface/80 p-8 rounded-3xl border border-white/5 backdrop-blur-md">
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted mb-6">Exploran Tópicos Similares</h2>
                <div className="flex flex-col gap-3">
                  {result.thematic_peers.map((artist, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-white/40"></div>
                      <span className="text-primary/80">{artist}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Botón Reset Minimalista al fondo */}
          <div className="mt-24 mb-12">
            <button 
              onClick={resetApp}
              className="text-[12px] text-muted hover:text-white transition-colors underline underline-offset-4 tracking-wide"
            >
              ¿Analizar otra obra?
            </button>
          </div>

        </div>
      )}
    </div>
  );
}

export default App;