import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Search, TrendingUp, TrendingDown, Bot, RefreshCw, Activity, BarChart3, Gauge } from 'lucide-react';
import clsx from 'clsx';
import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts';

interface Stock {
  symbol: string;
  price: number;
  change: number;
  history: number[];
}

interface NewsItem {
  title: string;
  link: string;
  publisher: string;
  timestamp: string | number;
}

interface Indicators {
  current_price: number;
  ma20: { value: number; signal: string };
  ma50: { value: number; signal: string };
  ma200: { value: number; signal: string };
  rsi: { value: number; signal: string };
  macd: { macd: number; signal: number; histogram: number; signal_text: string };
  bollinger: { upper: number; middle: number; lower: number; signal: string };
  stochastic: { value: number; signal: string };
  volume: { ratio: number; signal: string };
}

interface AIAnalysis {
  recommendation: string;
  confidence: number;
  summary: string;
  key_signals: string[];
  risk_level: string;
  target: string;
}

const MarketInsights: React.FC = () => {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [indicators, setIndicators] = useState<Indicators | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [priceFlash, setPriceFlash] = useState<Record<string, 'up' | 'down' | null>>({});
  const prevPricesRef = useRef<Record<string, number>>({});
  const liveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ─── Fetch initial full market data (history + prices) ───
  const fetchMarketData = useCallback(async (query?: string) => {
    try {
      const q = query?.trim() ? `?q=${query}` : '';
      const res = await fetch(`http://localhost:8000/api/market${q}`);
      const data = await res.json();
      setStocks(data.stocks || []);
      // Store initial prices
      const priceMap: Record<string, number> = {};
      (data.stocks || []).forEach((s: Stock) => { priceMap[s.symbol] = s.price; });
      prevPricesRef.current = priceMap;
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  }, []);

  // ─── Debounced search ───
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMarketData(searchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, fetchMarketData]);

  // ─── Live price polling every 2 seconds ───
  useEffect(() => {
    const pollLive = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/market-live');
        const data = await res.json();
        const liveStocks: { symbol: string; price: number; change: number }[] = data.stocks || [];

        setStocks(prev => {
          const flashUpdates: Record<string, 'up' | 'down' | null> = {};
          const updated = prev.map(stock => {
            const live = liveStocks.find(l => l.symbol === stock.symbol);
            if (live && live.price > 0) {
              const prevPrice = prevPricesRef.current[stock.symbol] || stock.price;
              if (live.price > prevPrice) flashUpdates[stock.symbol] = 'up';
              else if (live.price < prevPrice) flashUpdates[stock.symbol] = 'down';
              prevPricesRef.current[stock.symbol] = live.price;

              // Shift history: remove oldest, add new price
              const newHistory = [...(stock.history || [])];
              if (newHistory.length > 0) {
                newHistory.shift();
                newHistory.push(live.price);
              }
              return { ...stock, price: live.price, change: live.change, history: newHistory };
            }
            return stock;
          });

          // Flash effect
          if (Object.keys(flashUpdates).length > 0) {
            setPriceFlash(flashUpdates);
            setTimeout(() => setPriceFlash({}), 600);
          }
          return updated;
        });

        setLastUpdated(new Date());
      } catch {
        // silent fail on polling
      }
    };

    // Start polling after initial data loaded
    if (!loading && stocks.length > 0) {
      pollLive(); // immediate first poll
      liveIntervalRef.current = setInterval(pollLive, 2000);
    }

    return () => {
      if (liveIntervalRef.current) clearInterval(liveIntervalRef.current);
    };
  }, [loading, stocks.length > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Fetch news + indicators on mount ───
  useEffect(() => {
    Promise.all([
      fetch('http://localhost:8000/api/market-news').then(res => res.json()).catch(() => ({ news: [] })),
      fetch('http://localhost:8000/api/market-indicators').then(res => res.json()).catch(() => null)
    ])
    .then(([newsData, indicatorsData]) => {
      setNews(newsData.news || []);
      if (indicatorsData && indicatorsData.ma50) {
        setIndicators(indicatorsData as Indicators);
      }
    })
    .catch(console.error);
  }, []);

  // ─── Fetch AI Analysis ───
  const fetchAIAnalysis = useCallback(async () => {
    setAiLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/ai-analysis?symbol=^NSEI');
      const data = await res.json();
      setAiAnalysis(data.analysis || null);
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  }, []);

  // Auto-fetch AI analysis on mount
  useEffect(() => {
    fetchAIAnalysis();
  }, [fetchAIAnalysis]);

  // ─── Helper: Signal badge ───
  const SignalBadge = ({ signal }: { signal: string }) => {
    const isBuy = signal.toLowerCase().includes('buy') || signal.toLowerCase().includes('bullish') || signal.toLowerCase().includes('oversold');
    const isSell = signal.toLowerCase().includes('sell') || signal.toLowerCase().includes('bearish') || signal.toLowerCase().includes('overbought');
    return (
      <span className={clsx(
        "px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap",
        isBuy ? 'bg-green-100 text-green-600' :
        isSell ? 'bg-red-100 text-red-600' :
        'bg-gray-100 text-gray-500'
      )}>
        {signal}
      </span>
    );
  };

  // ─── Recommendation badge colors ───
  const getRecColor = (rec: string) => {
    const r = rec?.toUpperCase();
    if (r === 'BUY') return { bg: 'bg-gradient-to-r from-green-500 to-emerald-500', text: 'text-white', glow: 'shadow-green-200' };
    if (r === 'SELL') return { bg: 'bg-gradient-to-r from-red-500 to-rose-500', text: 'text-white', glow: 'shadow-red-200' };
    return { bg: 'bg-gradient-to-r from-amber-400 to-yellow-400', text: 'text-gray-900', glow: 'shadow-amber-200' };
  };

  return (
    <div className="space-y-6">
      {/* Header with search + live indicator */}
      <div className="flex items-center justify-between">
        <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-50 flex items-center gap-3 px-4 w-96 relative">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search Indian or US stocks (e.g., AAPL)..."
            className="bg-transparent border-none outline-none text-sm w-full font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && <span className="absolute right-3 top-2 text-xs text-finai-teal animate-pulse">Searching...</span>}
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
            </span>
            LIVE
          </div>
          {lastUpdated && (
            <span className="text-xs text-gray-400 font-mono">
              {lastUpdated.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {/* Stock Cards Grid */}
      <div className="grid grid-cols-3 gap-6">
        {loading && stocks.length === 0 ? (
          <div className="col-span-3 text-center py-10 text-gray-400">
            <RefreshCw className="animate-spin mx-auto mb-2" size={24} />
            Loading live market data...
          </div>
        ) : (
          stocks.length > 0 ? (
            stocks.map(stock => {
              const isPositive = stock.change >= 0;
              const chartData = stock.history ? stock.history.map((price, i) => ({ index: i, value: price })) : [];
              const minPrice = stock.history && stock.history.length > 0 ? Math.min(...stock.history) * 0.99 : 0;
              const maxPrice = stock.history && stock.history.length > 0 ? Math.max(...stock.history) * 1.01 : 100;
              const flash = priceFlash[stock.symbol];

              return (
                <div
                  key={stock.symbol}
                  className={clsx(
                    "bg-white rounded-2xl shadow-sm border flex flex-col relative overflow-hidden h-32 transition-all duration-300",
                    flash === 'up' ? 'border-green-300 shadow-green-100 shadow-md' :
                    flash === 'down' ? 'border-red-300 shadow-red-100 shadow-md' :
                    'border-gray-50'
                  )}
                >
                  <div className="p-5 pb-0 flex justify-between items-start z-10">
                    <div>
                      <h3 className="font-bold text-gray-800 tracking-tight">{stock.symbol}</h3>
                      <p className="text-xs text-gray-400 mt-1">{stock.symbol} Corp</p>
                    </div>
                    <div className="text-right">
                      <div className={clsx(
                        "font-bold font-mono transition-colors duration-300",
                        flash === 'up' ? 'text-green-600' :
                        flash === 'down' ? 'text-red-600' :
                        'text-gray-900'
                      )}>
                        ₹{stock.price.toLocaleString()}
                      </div>
                      <div className={clsx("text-sm mt-1 font-semibold flex items-center justify-end gap-1", isPositive ? "text-green-500" : "text-red-500")}>
                        {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        {Math.abs(stock.change).toFixed(2)}%
                      </div>
                    </div>
                  </div>

                  {/* Live Sparkline Chart */}
                  {chartData.length > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none opacity-40">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                          <defs>
                            <linearGradient id={`gradient-${stock.symbol}`} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={isPositive ? "#22c55e" : "#ef4444"} stopOpacity={0.5}/>
                              <stop offset="95%" stopColor={isPositive ? "#22c55e" : "#ef4444"} stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <YAxis domain={[minPrice, maxPrice]} hide />
                          <Area
                            type="monotone"
                            dataKey="value"
                            stroke={isPositive ? "#22c55e" : "#ef4444"}
                            strokeWidth={2}
                            fillOpacity={1}
                            fill={`url(#gradient-${stock.symbol})`}
                            isAnimationActive={false}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="col-span-3 text-center py-10 text-gray-500">No stocks found matching "{searchTerm}"</div>
          )
        )}
      </div>

      {/* AI Recommendation Card */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-finai-teal/5 to-transparent rounded-full -translate-y-32 translate-x-32" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <Bot size={20} className="text-finai-teal" />
              AI Market Analysis (NIFTY 50)
            </h3>
            <button
              onClick={fetchAIAnalysis}
              disabled={aiLoading}
              className="flex items-center gap-1.5 text-xs font-medium text-finai-teal hover:text-finai-teal/80 transition-colors disabled:opacity-40"
            >
              <RefreshCw size={14} className={aiLoading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          {aiLoading && !aiAnalysis ? (
            <div className="flex items-center justify-center py-10 gap-3 text-gray-400">
              <RefreshCw className="animate-spin" size={20} />
              <span className="text-sm">Analyzing market with AI...</span>
            </div>
          ) : aiAnalysis ? (
            <div className="grid grid-cols-12 gap-6">
              {/* Left: Recommendation + Confidence */}
              <div className="col-span-3 flex flex-col items-center justify-center text-center gap-3">
                <div className={clsx(
                  "px-6 py-3 rounded-xl text-lg font-black tracking-wider shadow-lg",
                  getRecColor(aiAnalysis.recommendation).bg,
                  getRecColor(aiAnalysis.recommendation).text,
                  getRecColor(aiAnalysis.recommendation).glow
                )}>
                  {aiAnalysis.recommendation}
                </div>
                <div className="text-xs text-gray-400">
                  Confidence: <span className="font-bold text-gray-700">{aiAnalysis.confidence}/10</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 mt-1">
                  <div
                    className={clsx("h-2 rounded-full transition-all duration-700", 
                      aiAnalysis.recommendation === 'BUY' ? 'bg-green-500' :
                      aiAnalysis.recommendation === 'SELL' ? 'bg-red-500' : 'bg-amber-400'
                    )}
                    style={{ width: `${(aiAnalysis.confidence / 10) * 100}%` }}
                  />
                </div>
                {aiAnalysis.risk_level && (
                  <span className={clsx(
                    "mt-1 px-3 py-1 rounded-lg text-xs font-semibold",
                    aiAnalysis.risk_level === 'Low' ? 'bg-green-50 text-green-600' :
                    aiAnalysis.risk_level === 'High' ? 'bg-red-50 text-red-600' :
                    'bg-amber-50 text-amber-600'
                  )}>
                    {aiAnalysis.risk_level} Risk
                  </span>
                )}
              </div>

              {/* Right: Summary + Signals */}
              <div className="col-span-9 space-y-4">
                <p className="text-sm text-gray-600 leading-relaxed">{aiAnalysis.summary}</p>
                {aiAnalysis.key_signals && aiAnalysis.key_signals.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Key Signals</h4>
                    <div className="flex flex-wrap gap-2">
                      {aiAnalysis.key_signals.map((sig, i) => (
                        <span key={i} className="px-3 py-1.5 bg-gray-50 rounded-lg text-xs text-gray-600 border border-gray-100">
                          {sig}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {aiAnalysis.target && aiAnalysis.target !== 'N/A' && (
                  <div className="text-xs text-gray-500">
                    Target: <span className="font-mono font-medium text-gray-700">{aiAnalysis.target}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-400 py-10">Unable to load AI analysis</div>
          )}
        </div>
        <p className="text-[10px] text-gray-300 mt-4 italic relative z-10">
          *AI-generated analysis. Not financial advice. Consult a SEBI-registered advisor.*
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6 mt-2">
        {/* Technical Indicators — Full */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-50">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2 mb-6">
            <Activity size={18} className="text-finai-teal" />
            Technical Indicators (NIFTY50)
          </h3>
          {indicators ? (
            <div className="space-y-3">
              {/* Current Price */}
              <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-3">
                <span className="text-gray-500 flex items-center gap-2"><Gauge size={14} /> Current Price</span>
                <span className="font-mono font-bold text-gray-800">₹{indicators.current_price?.toLocaleString()}</span>
              </div>

              {/* MA20 */}
              <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-3">
                <span className="text-gray-500">Moving Average (20)</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-medium">{indicators.ma20?.value.toLocaleString()}</span>
                  <SignalBadge signal={indicators.ma20?.signal} />
                </div>
              </div>

              {/* MA50 */}
              <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-3">
                <span className="text-gray-500">Moving Average (50)</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-medium">{indicators.ma50?.value.toLocaleString()}</span>
                  <SignalBadge signal={indicators.ma50?.signal} />
                </div>
              </div>

              {/* MA200 */}
              <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-3">
                <span className="text-gray-500">Moving Average (200)</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-medium">{indicators.ma200?.value.toLocaleString()}</span>
                  <SignalBadge signal={indicators.ma200?.signal} />
                </div>
              </div>

              {/* RSI */}
              <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-3">
                <span className="text-gray-500">RSI (14)</span>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-medium">{indicators.rsi?.value}</span>
                    {/* RSI bar */}
                    <div className="w-16 bg-gray-100 rounded-full h-1.5">
                      <div
                        className={clsx("h-1.5 rounded-full",
                          (indicators.rsi?.value || 50) < 30 ? 'bg-green-500' :
                          (indicators.rsi?.value || 50) > 70 ? 'bg-red-500' : 'bg-amber-400'
                        )}
                        style={{ width: `${Math.min(indicators.rsi?.value || 50, 100)}%` }}
                      />
                    </div>
                  </div>
                  <SignalBadge signal={indicators.rsi?.signal} />
                </div>
              </div>

              {/* MACD */}
              <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-3">
                <span className="text-gray-500 flex items-center gap-2"><BarChart3 size={14} /> MACD</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs">
                    {indicators.macd?.macd} / {indicators.macd?.signal}
                    <span className={clsx("ml-1", indicators.macd?.histogram > 0 ? 'text-green-500' : 'text-red-500')}>
                      ({indicators.macd?.histogram > 0 ? '+' : ''}{indicators.macd?.histogram})
                    </span>
                  </span>
                  <SignalBadge signal={indicators.macd?.signal_text} />
                </div>
              </div>

              {/* Bollinger Bands */}
              <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-3">
                <span className="text-gray-500">Bollinger Bands</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs">
                    {indicators.bollinger?.lower} — <strong>{indicators.bollinger?.middle}</strong> — {indicators.bollinger?.upper}
                  </span>
                  <SignalBadge signal={indicators.bollinger?.signal} />
                </div>
              </div>

              {/* Stochastic */}
              <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-3">
                <span className="text-gray-500">Stochastic %K</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-medium">{indicators.stochastic?.value}</span>
                  <SignalBadge signal={indicators.stochastic?.signal} />
                </div>
              </div>

              {/* Volume */}
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500">Volume Ratio</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-medium">{indicators.volume?.ratio}x</span>
                  <SignalBadge signal={indicators.volume?.signal} />
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-400 py-10">
              <RefreshCw className="animate-spin mx-auto mb-2" size={20} />
              Loading indicators...
            </div>
          )}
        </div>

        {/* News & Sentiment */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-50 max-h-[480px] overflow-y-auto overflow-x-hidden">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2 mb-6 sticky top-0 bg-white z-10 pb-2">
            <span className="text-finai-teal">📰</span> Live News
          </h3>
          <div className="space-y-4">
            {news.length === 0 && !loading && (
              <div className="text-gray-500 text-sm text-center">No news available</div>
            )}
            {news.map((item, index) => (
              <a
                key={index}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col gap-2 border-b border-gray-50 pb-4 last:border-0 hover:bg-gray-50 transition-colors -mx-4 px-4 rounded-lg"
              >
                <span className="text-gray-800 leading-relaxed font-medium text-sm line-clamp-2 hover:text-finai-teal transition-colors">
                  {item.title}
                </span>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">{item.publisher}</span>
                  {item.timestamp && (
                    <span className="text-xs text-gray-400">
                      {typeof item.timestamp === 'number'
                        ? new Date(item.timestamp * 1000).toLocaleDateString()
                        : new Date(item.timestamp).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketInsights;
