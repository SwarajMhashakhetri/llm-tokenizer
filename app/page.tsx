'use client';

import { useState, useEffect } from 'react';
import { Tokenizer, getDefaultTokenizer } from '@/lib/tokenizer';

export default function TokenizerPage() {
  const [inputText, setInputText] = useState('Many words map to one token, but some don\'t: indivisible.');
  const [tokenizer, setTokenizer] = useState<Tokenizer | null>(null);
  const [activeTab, setActiveTab] = useState<'text' | 'ids'>('text');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize tokenizer
    const timer = setTimeout(() => {
      const tok = getDefaultTokenizer();
      setTokenizer(tok);
      setIsLoading(false);
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  const visualTokens = tokenizer?.encodeWithVisual(inputText) || [];
  const tokenIds = tokenizer?.encode(inputText) || [];
  const charCount = inputText.length;
  const tokenCount = tokenIds.length;

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white font-mono">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-cyan-500/20 backdrop-blur-sm bg-black/20">
          <div className="max-w-6xl mx-auto px-6 py-8">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
              <h1 className="text-4xl font-bold bg-linear-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                BPE Tokenizer
              </h1>
            </div>
            <p className="text-gray-400 text-sm ml-6">
              Byte Pair Encoding Visualizer • Trained on custom corpus
            </p>
          </div>
        </header>

        {/* Main content */}
        <main className="max-w-6xl mx-auto px-6 py-12">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-cyan-400 flex items-center gap-3">
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce delay-200"></div>
                <span className="ml-2">Initializing tokenizer...</span>
              </div>
            </div>
          ) : (
            <>
              {/* Input area */}
              <div className="mb-8">
                <label className=" text-sm text-gray-400 mb-3 flex items-center gap-2">
                  <span className="w-1 h-1 bg-cyan-400 rounded-full"></span>
                  INPUT TEXT
                </label>
                 <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="w-full h-40 bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-gray-100 placeholder-gray-600 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300 backdrop-blur-sm resize-none"
                    placeholder="Enter text to tokenize..."
                  />
                <div className="mt-3 text-xs text-gray-500 flex gap-4">
                  <span>Hint: Try emojis 🔥, numbers 123456, or common phrases</span>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-linear-to-br from-cyan-500/10 to-cyan-500/5 border border-cyan-500/20 rounded-lg p-6 backdrop-blur-sm">
                  <div className="text-sm text-gray-400 mb-2">Tokens</div>
                  <div className="text-4xl font-bold text-cyan-400">{tokenCount}</div>
                </div>
                <div className="bg-linear-to-br from-purple-500/10 to-purple-500/5 border border-purple-500/20 rounded-lg p-6 backdrop-blur-sm">
                  <div className="text-sm text-gray-400 mb-2">Characters</div>
                  <div className="text-4xl font-bold text-purple-400">{charCount}</div>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setActiveTab('text')}
                  className={`px-6 py-2 rounded-lg transition-all duration-300 ${
                    activeTab === 'text'
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                      : 'bg-black/20 text-gray-500 border border-gray-700/40 hover:border-gray-600'
                  }`}
                >
                  Text
                </button>
                <button
                  onClick={() => setActiveTab('ids')}
                  className={`px-6 py-2 rounded-lg transition-all duration-300 ${
                    activeTab === 'ids'
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                      : 'bg-black/20 text-gray-500 border border-gray-700/40 hover:border-gray-600'
                  }`}
                >
                  Token IDs
                </button>
              </div>

              {/* Output area */}
              <div className="bg-black/40 border border-cyan-500/30 rounded-lg p-6 backdrop-blur-sm min-h-75">
                {activeTab === 'text' ? (
                  <div className="flex flex-wrap gap-1 leading-relaxed text-lg">
                    {visualTokens.map((token, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 rounded transition-all duration-200 hover:scale-105 cursor-default border border-white/20 hover:border-white/40"
                        style={{
                          backgroundColor: token.color + '40',
                          color: token.color,
                          animation: `fadeIn 0.3s ease-out ${idx * 0.02}s both`,
                        }}
                        title={`Token ID: ${token.token}`}
                      >
                        {token.text}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2 font-mono text-sm">
                    {tokenIds.map((id, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 bg-linear-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 rounded hover:border-cyan-400/60 transition-all duration-200 hover:scale-105 cursor-default text-cyan-300"
                        style={{
                          animation: `fadeIn 0.3s ease-out ${idx * 0.02}s both`,
                        }}
                      >
                        {id}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Info section */}
              <div className="mt-12 p-6 bg-linear-to-br from-purple-500/5 to-cyan-500/5 border border-purple-500/20 rounded-lg backdrop-blur-sm">
                <h3 className="text-lg font-bold text-purple-400 mb-3 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-purple-400 rounded-full"></span>
                  How it works
                </h3>
                <div className="text-sm text-gray-400 space-y-2 leading-relaxed">
                  <p>
                    This tokenizer uses <span className="text-cyan-400">Byte Pair Encoding (BPE)</span>, 
                    the same algorithm used by GPT models. It learns to merge frequently occurring byte pairs 
                    into new tokens, building a vocabulary of {tokenCount > 0 ? '300 tokens' : 'custom tokens'}.
                  </p>
                  <p className="text-xs text-gray-500 mt-3">
                    • Hover over tokens to see their IDs<br/>
                    • Common sequences like "the", "ing", numbers get merged into single tokens<br/>
                    • Unicode characters (emojis, special chars) may span multiple tokens
                  </p>
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .delay-100 {
          animation-delay: 100ms;
        }
        
        .delay-200 {
          animation-delay: 200ms;
        }
        
        .delay-1000 {
          animation-delay: 1000ms;
        }
      `}</style>
    </div>
  );
}