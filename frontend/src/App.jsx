import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Activity, AlertTriangle, HeartPulse, Info, CheckCircle, Edit3 } from 'lucide-react';
import './index.css';

function App() {
  const [customText, setCustomText] = useState("");
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const analyzeText = async (text) => {
    if (!text.trim()) return;
    
    setLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000';
      const response = await fetch(`${backendUrl}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      if (!response.ok) throw new Error('Analysis failed');
      
      const data = await response.json();
      setAnalysisResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to connect to the analysis engine. Ensure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (level) => {
    switch (level) {
      case 'High': return 'status-high';
      case 'Medium': return 'status-medium';
      default: return 'status-low';
    }
  };

  const getAlertConfig = (level) => {
    switch (level) {
      case 'High': 
        return { 
          class: 'alert-high', 
          icon: <AlertTriangle size={24} strokeWidth={2.5} />, 
          title: "Immediate Intervention Recommended", 
          desc: "High distress signals detected. Automated resources (e.g., crisis lines, supportive outreach) should be triggered." 
        };
      case 'Medium': 
        return { 
          class: 'alert-medium', 
          icon: <Info size={24} strokeWidth={2.5} />, 
          title: "Monitor Closely", 
          desc: "Moderate distress detected. Recommend subtle check-ins or providing self-care resources." 
        };
      default: 
        return { 
          class: 'alert-low', 
          icon: <CheckCircle size={24} strokeWidth={2.5} />, 
          title: "No Immediate Action Required", 
          desc: "Text indicates low distress. Standard engagement protocols apply." 
        };
    }
  };

  return (
    <>
      {/* Animated Background Blobs */}
      <div className="bg-blobs">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>

      <div className="header">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          MindCheck AI
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          Proactive mental health monitoring through NLP
        </motion.p>
      </div>

      <motion.div 
        className="warning-banner glass"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <AlertTriangle size={24} strokeWidth={2.5} />
        <div>
          <strong>Disclaimer: </strong> 
          The application is a prototype/demonstration tool. The AI models used are not substitutes for professional clinical diagnosis and are purely for educational or research demonstration purposes.
        </div>
      </motion.div>
      
      <div className="app-container">
        {/* Left Column: Input Area */}
        <motion.div 
          className="input-column glass"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <h2 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
             <Edit3 size={24} color="var(--primary)" /> Analyze Text
          </h2>
          
          <div className="custom-input">
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.6', fontSize: '1.05rem' }}>
              Enter any text, social media post, or message below to evaluate it for early signs of distress using Hugging Face NLP.
            </p>
            <textarea 
              rows="10" 
              placeholder="e.g., 'I bet half of us are listening or watching to fall asleep rn. If so I wish everyone sweet dreams and a great upcoming. Whether its school or work or life in general. Goodnight everyone and sweet dreams❤'"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
            />
            <button 
              className="btn-primary" 
              onClick={() => analyzeText(customText)}
              disabled={loading || !customText.trim()}
            >
              {loading ? (
                <><Activity size={20} className="animate-spin" /> Analyzing...</>
              ) : (
                <><Send size={20} /> Analyze Text</>
              )}
            </button>
          </div>
        </motion.div>

        {/* Right Column: Dashboard */}
        <motion.div 
          className="dashboard-column glass"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          {!loading && !analysisResult && !error && (
            <div className="empty-state">
              <HeartPulse size={64} strokeWidth={1} />
              <p>Enter text to the left to see the AI emotional analysis and distress index.</p>
            </div>
          )}

          {loading && (
            <div className="empty-state">
              <motion.div 
                animate={{ scale: [1, 1.2, 1] }} 
                transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
              >
                <Activity size={64} color="var(--primary)" strokeWidth={1} />
              </motion.div>
              <p style={{ color: 'var(--primary)', fontWeight: '500' }}>Processing via Local AI Model...</p>
            </div>
          )}

          {error && (
            <div className="empty-state" style={{ color: 'var(--danger)' }}>
              <AlertTriangle size={64} strokeWidth={1} />
              <p>{error}</p>
            </div>
          )}

          <AnimatePresence>
            {analysisResult && !loading && (
              <motion.div 
                className="result-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="distress-meter">
                  <div className={`meter-circle ${getStatusClass(analysisResult.distress_level)}`}>
                    <h2>{analysisResult.distress_score}</h2>
                    <span>{analysisResult.distress_level}</span>
                  </div>
                  <div className="distress-info">
                    <h3>Distress Index Score</h3>
                    <p>Calculated based on weighted negative emotions (sadness, fear, anger, disgust).</p>
                  </div>
                </div>

                <div className="emotions-list">
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', fontWeight: '700' }}>Top Detected Emotions</h3>
                  {analysisResult.emotions.map((emotion, index) => (
                    <div key={emotion.name} className="emotion-item">
                      <span className="emotion-name">{emotion.name}</span>
                      <div className="emotion-bar-bg">
                        <motion.div 
                          className="emotion-bar-fill" 
                          initial={{ width: 0 }}
                          animate={{ width: `${emotion.score}%` }}
                          transition={{ duration: 1, delay: index * 0.1, ease: "easeOut" }}
                          style={{ 
                            background: ['Sadness', 'Fear', 'Anger', 'Disgust'].includes(emotion.name) 
                              ? 'linear-gradient(90deg, #f59e0b, #ef4444)' 
                              : 'linear-gradient(90deg, #38bdf8, #0ea5e9)' 
                          }}
                        />
                      </div>
                      <span className="emotion-score">{emotion.score}%</span>
                    </div>
                  ))}
                </div>

                {(() => {
                  const alert = getAlertConfig(analysisResult.distress_level);
                  return (
                    <motion.div 
                      className={`intervention-alert ${alert.class}`}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5, delay: 0.3 }}
                    >
                      <div className="alert-icon">{alert.icon}</div>
                      <div>
                        <h4 style={{ marginBottom: '0.3rem', fontSize: '1.05rem' }}>{alert.title}</h4>
                        <p style={{ fontSize: '0.95rem', opacity: 0.9, lineHeight: '1.5' }}>{alert.desc}</p>
                      </div>
                    </motion.div>
                  );
                })()}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </>
  );
}

export default App;
