import React, { useState, useMemo, useEffect } from 'react';
import { 
  GraduationCap, 
  X, 
  Search, 
  Filter, 
  Download, 
  Users, 
  Award, 
  BarChart3, 
  AlertTriangle, 
  CheckCircle2, 
  Trash2, 
  Key, 
  ShieldCheck, 
  Clock, 
  Calendar,
  ChevronRight,
  TrendingUp,
  Sparkles,
  Info,
  RefreshCw,
  Globe2,
  Check
} from 'lucide-react';
import { StudentSessionRecord, MistakeRecord } from '../types/game';
import { 
  getStudentSessions, 
  clearAllStudentSessions, 
  deleteStudentSession,
  clearLeaderboard,
  getTeacherPin, 
  saveTeacherPin,
  fetchCloudStudentSessions
} from '../utils/storage';
import { sound } from '../utils/audio';

interface TeacherDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TeacherDashboardModal: React.FC<TeacherDashboardModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [sessions, setSessions] = useState<StudentSessionRecord[]>(() => getStudentSessions());
  const [activeTab, setActiveTab] = useState<'roster' | 'analytics' | 'settings'>('roster');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterSifir, setFilterSifir] = useState<string>('Semua');
  const [selectedStudentForDetail, setSelectedStudentForDetail] = useState<StudentSessionRecord | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Deletion and Confirmation states (No window.confirm/alert)
  const [sessionToDelete, setSessionToDelete] = useState<StudentSessionRecord | null>(null);
  const [isConfirmingClearAll, setIsConfirmingClearAll] = useState<boolean>(false);
  const [isConfirmingClearLeaderboard, setIsConfirmingClearLeaderboard] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Settings: Change PIN state
  const [newPin, setNewPin] = useState<string>('');
  const [pinChangeMsg, setPinChangeMsg] = useState<{ text: string; isError: boolean } | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadData = async () => {
    setIsRefreshing(true);
    try {
      const data = await fetchCloudStudentSessions();
      setSessions(data);
    } catch {
      setSessions(getStudentSessions());
    } finally {
      setIsRefreshing(false);
    }
  };

  // Refresh sessions whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setSessions(getStudentSessions());
      setPinChangeMsg(null);
      loadData();
    }
  }, [isOpen]);

  // Analyze most frequent collective mistakes across class
  const commonMistakes = useMemo(() => {
    const errorMap: Record<string, { num1: number; num2: number; answer: number; count: number; wrongAnswers: number[] }> = {};
    sessions.forEach((s) => {
      s.mistakes.forEach((m) => {
        const key = `${m.num1}x${m.num2}`;
        if (!errorMap[key]) {
          errorMap[key] = {
            num1: m.num1,
            num2: m.num2,
            answer: m.correctAnswer,
            count: 0,
            wrongAnswers: [],
          };
        }
        errorMap[key].count += 1;
        errorMap[key].wrongAnswers.push(m.studentAnswer);
      });
    });

    return Object.values(errorMap)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [sessions]);

  if (!isOpen) return null;

  // Compute Class Overview Metrics
  const totalSessions = sessions.length;
  const avgScore = totalSessions > 0 
    ? Math.round(sessions.reduce((acc, s) => acc + s.score, 0) / totalSessions) 
    : 0;
  const avgAccuracy = totalSessions > 0 
    ? Math.round(sessions.reduce((acc, s) => acc + s.accuracy, 0) / totalSessions) 
    : 0;

  // Filtered Sessions Roster
  const filteredSessions = sessions.filter((s) => {
    const matchName = s.playerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchSifir = filterSifir === 'Semua' || s.sifirChoice.includes(filterSifir);
    return matchName && matchSifir;
  });

  // Export to CSV for KPM PBD reporting
  const handleExportCSV = () => {
    sound.playClick();
    if (sessions.length === 0) return;

    const headers = [
      'ID Sesi',
      'Tarikh & Masa',
      'Nama Murid / Kelas',
      'Mod Kesukaran',
      'Sifir Sasaran',
      'Markah Betul',
      'Jumlah Soalan',
      'Peratus Ketepatan (%)',
      'Streak Tertinggi',
      'Tahap Penguasaan (TP)',
      'Status PBD',
      'Bilangan Kesilapan',
    ];

    const rows = sessions.map((s) => [
      `"${s.id}"`,
      `"${s.dateFormatted}"`,
      `"${s.playerName.replace(/"/g, '""')}"`,
      `"${s.difficulty === 'mencabar' ? 'Mencabar' : 'Santai'}"`,
      `"${s.sifirChoice}"`,
      s.score,
      s.totalAnswered,
      `${s.accuracy}%`,
      s.maxStreak,
      s.tpLevel,
      `"${s.tpDescription}"`,
      s.mistakes.length,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_PBD_FlappySifir_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Delete Single Session Confirmation Handler
  const handleConfirmDeleteSingle = async () => {
    if (!sessionToDelete) return;
    setIsDeleting(true);
    sound.playClick();
    try {
      const updated = await deleteStudentSession(sessionToDelete.id);
      setSessions(updated);
      if (selectedStudentForDetail?.id === sessionToDelete.id) {
        setSelectedStudentForDetail(null);
      }
      showToast(`Rekod untuk "${sessionToDelete.playerName}" telah dipadam.`);
    } catch {
      showToast('Gagal memadam rekod.');
    } finally {
      setIsDeleting(false);
      setSessionToDelete(null);
    }
  };

  // Delete All Sessions Confirmation Handler
  const handleConfirmClearAll = async () => {
    setIsDeleting(true);
    sound.playClick();
    try {
      await clearAllStudentSessions();
      setSessions([]);
      setSelectedStudentForDetail(null);
      showToast('Semua rekod sesi murid berjaya dipadam sepenuhnya!');
    } catch {
      showToast('Gagal memadam semua rekod.');
    } finally {
      setIsDeleting(false);
      setIsConfirmingClearAll(false);
    }
  };

  // Delete Leaderboard Confirmation Handler
  const handleConfirmClearLeaderboard = async () => {
    setIsDeleting(true);
    sound.playClick();
    try {
      await clearLeaderboard();
      showToast('Papan skor berjaya dikosongkan!');
    } catch {
      showToast('Gagal mengosongkan papan skor.');
    } finally {
      setIsDeleting(false);
      setIsConfirmingClearLeaderboard(false);
    }
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPin || newPin.trim().length < 4) {
      setPinChangeMsg({ text: 'PIN mesti mempunyai sekurang-kurangnya 4 digit!', isError: true });
      return;
    }
    const success = saveTeacherPin(newPin.trim());
    if (success) {
      setPinChangeMsg({ text: 'Kod PIN Guru berjaya dikemaskini!', isError: false });
      setNewPin('');
    } else {
      setPinChangeMsg({ text: 'Gagal mengemaskini PIN.', isError: true });
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl p-4 sm:p-7 shadow-2xl border-4 border-indigo-400 text-slate-800 max-h-[94vh] flex flex-col">
        
        {/* Toast Notification Banner */}
        {toastMessage && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-80 bg-emerald-600 text-white font-bold text-xs sm:text-sm px-4 py-2 rounded-2xl shadow-xl border border-emerald-400 flex items-center gap-2 animate-in slide-in-from-top-4">
            <Check className="w-4 h-4 text-white" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 sm:p-2.5 bg-indigo-100 rounded-2xl text-indigo-700">
              <GraduationCap className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-2xl font-black text-indigo-950 font-['Fredoka',sans-serif]">
                  Portal Guru: Pentaksiran Sifir
                </h2>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full border border-emerald-300 hidden sm:flex items-center gap-1">
                  <Globe2 className="w-3 h-3 text-emerald-600" />
                  <span>Cloud Diselaraskan</span>
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 font-bold">
                Rekod pencapaian murid, tahap penguasaan PBD & pengurusan data
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              title="Muat semula rekod murid daripada Cloud"
              onClick={() => {
                sound.playClick();
                loadData();
              }}
              disabled={isRefreshing}
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-full cursor-pointer transition disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-full cursor-pointer transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 py-2.5 border-b border-slate-100 shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveTab('roster');
            }}
            className={`px-3 sm:px-4 py-1.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'roster'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Senarai Murid ({sessions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveTab('analytics');
            }}
            className={`px-3 sm:px-4 py-1.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'analytics'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Analisis & Kelemahan Sifir</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveTab('settings');
            }}
            className={`px-3 sm:px-4 py-1.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
            }`}
          >
            <Key className="w-4 h-4" />
            <span>Tetapan & Reset</span>
          </button>
        </div>

        {/* ============================================================== */}
        {/* TAB 1: SENARAI MURID (ROSTER & ACTION BUTTONS)                 */}
        {/* ============================================================== */}
        {activeTab === 'roster' && (
          <div className="flex-1 flex flex-col min-h-0 pt-3 space-y-3">
            
            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-3 gap-2 shrink-0">
              <div className="bg-sky-50 p-2.5 rounded-2xl border border-sky-200 flex items-center gap-2">
                <span className="text-xl sm:text-2xl">👥</span>
                <div>
                  <div className="text-[10px] text-sky-800 font-bold uppercase">Jumlah Sesi</div>
                  <div className="text-base sm:text-lg font-black text-slate-800">{totalSessions}</div>
                </div>
              </div>

              <div className="bg-emerald-50 p-2.5 rounded-2xl border border-emerald-200 flex items-center gap-2">
                <span className="text-xl sm:text-2xl">🎯</span>
                <div>
                  <div className="text-[10px] text-emerald-800 font-bold uppercase">Purata Skor</div>
                  <div className="text-base sm:text-lg font-black text-slate-800">{avgScore}</div>
                </div>
              </div>

              <div className="bg-amber-50 p-2.5 rounded-2xl border border-amber-200 flex items-center gap-2">
                <span className="text-xl sm:text-2xl">📈</span>
                <div>
                  <div className="text-[10px] text-amber-800 font-bold uppercase">Ketepatan Kelas</div>
                  <div className="text-base sm:text-lg font-black text-slate-800">{avgAccuracy}%</div>
                </div>
              </div>
            </div>

            {/* Filter, Search & Export Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex-1 min-w-[180px] relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari murid..."
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={filterSifir}
                  onChange={(e) => setFilterSifir(e.target.value)}
                  className="bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 py-1.5 px-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer"
                >
                  <option value="Semua">Semua Sifir</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                    <option key={num} value={`Sifir ${num}`}>Sifir {num}</option>
                  ))}
                  <option value="Campuran">Campuran</option>
                </select>

                <button
                  type="button"
                  onClick={handleExportCSV}
                  disabled={sessions.length === 0}
                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl text-xs font-black cursor-pointer flex items-center gap-1 shadow-xs transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Eksport CSV</span>
                </button>

                {sessions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsConfirmingClearAll(true)}
                    className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-black cursor-pointer flex items-center gap-1 border border-rose-200 transition"
                    title="Padam Semua Rekod Sesi"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Padam Semua</span>
                  </button>
                )}
              </div>
            </div>

            {/* Table Area */}
            <div className="flex-1 overflow-y-auto border border-slate-200 rounded-2xl">
              {filteredSessions.length === 0 ? (
                <div className="py-12 text-center text-slate-400 font-bold">
                  <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm">Tiada rekod murid dijumpai.</p>
                  <p className="text-xs text-slate-400 mt-1">Rekod akan bertambah apabila murid bermain.</p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-100 text-slate-600 font-black uppercase text-[10px] tracking-wider sticky top-0 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Murid / Kelas</th>
                      <th className="py-2.5 px-2">Mod</th>
                      <th className="py-2.5 px-2">Sifir</th>
                      <th className="py-2.5 px-2 text-center">Skor</th>
                      <th className="py-2.5 px-2 text-center">Ketepatan</th>
                      <th className="py-2.5 px-2 text-center">Aras PBD</th>
                      <th className="py-2.5 px-2">Tarikh & Masa</th>
                      <th className="py-2.5 px-2 text-center">Tindakan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-bold">
                    {filteredSessions.map((session) => {
                      const isHighTP = session.tpLevel === 'TP5' || session.tpLevel === 'TP6';
                      const isLowTP = session.tpLevel === 'TP1' || session.tpLevel === 'TP2';
                      return (
                        <tr key={session.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-2 px-3">
                            <div className="font-black text-slate-800 text-xs sm:text-sm">
                              {session.playerName}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Streak: {session.maxStreak}x • Kesilapan: {session.mistakes.length}
                            </div>
                          </td>

                          <td className="py-2 px-2 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${
                              session.difficulty === 'mencabar'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {session.difficulty === 'mencabar' ? '🔥 Mencabar' : '🍃 Santai'}
                            </span>
                          </td>

                          <td className="py-2 px-2">
                            <span className="bg-sky-100 text-sky-800 px-2 py-0.5 rounded-lg text-[10px] font-black">
                              {session.sifirChoice}
                            </span>
                          </td>

                          <td className="py-2 px-2 text-center">
                            <span className="font-black text-slate-900 text-sm">
                              {session.score}
                            </span>
                            <span className="text-slate-400 text-[10px]"> / {session.totalAnswered}</span>
                          </td>

                          <td className="py-2 px-2 text-center">
                            <span
                              className={`px-1.5 py-0.5 rounded font-black text-[10px] ${
                                session.accuracy >= 80
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : session.accuracy >= 60
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {session.accuracy}%
                            </span>
                          </td>

                          <td className="py-2 px-2 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                isHighTP
                                  ? 'bg-emerald-500 text-white'
                                  : isLowTP
                                  ? 'bg-rose-500 text-white'
                                  : 'bg-amber-500 text-white'
                              }`}
                              title={session.tpDescription}
                            >
                              {session.tpLevel}
                            </span>
                          </td>

                          <td className="py-2 px-2 text-[10px] text-slate-500 whitespace-nowrap">
                            {session.dateFormatted}
                          </td>

                          <td className="py-2 px-2 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  sound.playClick();
                                  setSelectedStudentForDetail(session);
                                }}
                                className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-[10px] font-black cursor-pointer transition border border-indigo-200"
                              >
                                Analisis
                              </button>
                              
                              <button
                                type="button"
                                onClick={() => {
                                  sound.playClick();
                                  setSessionToDelete(session);
                                }}
                                className="p-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-[10px] font-black cursor-pointer transition border border-rose-200"
                                title="Padam rekod ini"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: ANALISIS KESILAPAN KELAS                                */}
        {/* ============================================================== */}
        {activeTab === 'analytics' && (
          <div className="flex-1 overflow-y-auto pt-3 space-y-4">
            <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200">
              <h3 className="text-sm font-black text-amber-950 mb-1 flex items-center gap-1.5 font-['Fredoka',sans-serif]">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Top 5 Soalan Paling Kerap Silap (Satu Kelas)</span>
              </h3>
              <p className="text-xs text-amber-800 font-bold mb-3">
                Gunakan maklumat ini untuk membimbing murid pada sesi latih tubi seterusnya.
              </p>

              {commonMistakes.length === 0 ? (
                <div className="p-4 bg-white rounded-xl text-center text-xs font-bold text-slate-500">
                  Tiada kesilapan direkodkan setakat ini. Syabas!
                </div>
              ) : (
                <div className="space-y-2">
                  {commonMistakes.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white rounded-xl border border-amber-200 flex items-center justify-between shadow-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 font-black text-xs flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="text-base font-black text-slate-800">
                            {item.num1} × {item.num2} = <span className="text-emerald-600">{item.answer}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 font-bold">
                            Jawapan lazim murid keliru: {Array.from(new Set(item.wrongAnswers)).slice(0, 3).join(', ')}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-black text-rose-600 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200">
                          {item.count} murid salah
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* KSSR Rubric Guide */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
              <h4 className="font-black text-slate-800 mb-2 font-['Fredoka',sans-serif]">
                Panduan Rubrik Pentaksiran Bilik Darjah (PBD) Sifir:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-200">
                  <strong className="text-emerald-800">TP6:</strong> Ketepatan ≥ 90% & Skor ≥ 10 (Cemerlang)
                </div>
                <div className="p-2 bg-sky-50 rounded-xl border border-sky-200">
                  <strong className="text-sky-800">TP5:</strong> Ketepatan ≥ 80% (Sangat Baik)
                </div>
                <div className="p-2 bg-indigo-50 rounded-xl border border-indigo-200">
                  <strong className="text-indigo-800">TP4:</strong> Ketepatan ≥ 70% (Memuaskan)
                </div>
                <div className="p-2 bg-amber-50 rounded-xl border border-amber-200">
                  <strong className="text-amber-800">TP3:</strong> Ketepatan ≥ 50% (Tahap Minimum)
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: TETAPAN PIN & ZON PADAM DATA                            */}
        {/* ============================================================== */}
        {activeTab === 'settings' && (
          <div className="flex-1 overflow-y-auto pt-3 space-y-4">
            
            {/* Tukar PIN Guru */}
            <div className="max-w-md mx-auto p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-indigo-600" />
                <h4 className="text-sm font-black text-slate-800 font-['Fredoka',sans-serif]">
                  Tukar Kod PIN Guru
                </h4>
              </div>

              <form onSubmit={handleChangePin} className="space-y-2">
                <div>
                  <input
                    type="password"
                    maxLength={10}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    placeholder="Contoh: 8888 atau 2026"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-black text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </div>

                {pinChangeMsg && (
                  <div
                    className={`text-xs font-bold p-2 rounded-xl flex items-center gap-1.5 ${
                      pinChangeMsg.isError
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    <span>{pinChangeMsg.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black cursor-pointer shadow-sm transition"
                >
                  Simpan Kod PIN Baharu
                </button>
              </form>
            </div>

            {/* Zon Padam & Reset Data */}
            <div className="max-w-md mx-auto p-4 bg-rose-50 rounded-2xl border border-rose-200 text-center space-y-3">
              <div>
                <h4 className="text-xs font-black text-rose-900 uppercase tracking-wide mb-1">
                  Zon Pengurusan & Padam Data
                </h4>
                <p className="text-[11px] text-rose-700 font-medium">
                  Padam rekod sesi murid atau kosongkan papan skor daripada peranti dan Cloud Firestore.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setIsConfirmingClearLeaderboard(true)}
                  className="px-3 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black cursor-pointer flex items-center justify-center gap-1.5 transition shadow-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Padam Papan Skor</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsConfirmingClearAll(true)}
                  className="px-3 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black cursor-pointer flex items-center justify-center gap-1.5 transition shadow-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Padam Semua Rekod Murid</span>
                </button>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* ============================================================== */}
      {/* IN-APP CONFIRMATION MODAL: PADAM 1 SESI MURID                  */}
      {/* ============================================================== */}
      {sessionToDelete && (
        <div className="absolute inset-0 z-70 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in zoom-in-95 duration-150">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full border-4 border-rose-400 text-center shadow-2xl">
            <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-2">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-1 font-['Fredoka',sans-serif]">
              Padam Rekod Ini?
            </h3>
            
            <p className="text-xs text-slate-600 mb-4 font-medium">
              Adakah cikgu pasti ingin memadam rekod untuk <strong className="text-slate-900 font-bold">{sessionToDelete.playerName}</strong> ({sessionToDelete.sifirChoice})?
            </p>

            <div className="flex gap-2 justify-center">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setSessionToDelete(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl cursor-pointer transition"
              >
                Batal
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDeleteSingle}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-xl cursor-pointer shadow-md flex items-center justify-center gap-1.5 transition"
              >
                {isDeleting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                <span>{isDeleting ? 'Memadam...' : 'Ya, Padam'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* IN-APP CONFIRMATION MODAL: PADAM SEMUA REKOD SESI MURID        */}
      {/* ============================================================== */}
      {isConfirmingClearAll && (
        <div className="absolute inset-0 z-70 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in zoom-in-95 duration-150">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full border-4 border-rose-500 text-center shadow-2xl">
            <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-2 animate-bounce">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-black text-rose-950 mb-1 font-['Fredoka',sans-serif]">
              Padam Semua {sessions.length} Rekod?
            </h3>
            
            <p className="text-xs text-slate-600 mb-4 font-medium">
              Semua data murid akan dipadam daripada peranti ini serta Cloud Firestore. Tindakan ini tidak boleh diundur.
            </p>

            <div className="flex gap-2 justify-center">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setIsConfirmingClearAll(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl cursor-pointer transition"
              >
                Batal
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmClearAll}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-xl cursor-pointer shadow-md flex items-center justify-center gap-1.5 transition"
              >
                {isDeleting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                <span>{isDeleting ? 'Memadam...' : 'Ya, Padam Semua'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* IN-APP CONFIRMATION MODAL: PADAM PAPAN SKOR                    */}
      {/* ============================================================== */}
      {isConfirmingClearLeaderboard && (
        <div className="absolute inset-0 z-70 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in zoom-in-95 duration-150">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full border-4 border-amber-400 text-center shadow-2xl">
            <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto mb-2">
              <Award className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-1 font-['Fredoka',sans-serif]">
              Kosongkan Papan Skor?
            </h3>
            
            <p className="text-xs text-slate-600 mb-4 font-medium">
              Semua kedudukan skor tertinggi akan dikosongkan daripada peranti dan Cloud Firestore.
            </p>

            <div className="flex gap-2 justify-center">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setIsConfirmingClearLeaderboard(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl cursor-pointer transition"
              >
                Batal
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmClearLeaderboard}
                className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs rounded-xl cursor-pointer shadow-md flex items-center justify-center gap-1.5 transition"
              >
                {isDeleting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                <span>{isDeleting ? 'Memadam...' : 'Ya, Kosongkan'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* INDIVIDUAL STUDENT DETAIL MODAL                                */}
      {/* ============================================================== */}
      {selectedStudentForDetail && (
        <div className="absolute inset-0 z-60 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white rounded-3xl p-5 sm:p-6 shadow-2xl border-4 border-indigo-300 text-slate-800">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900 font-['Fredoka',sans-serif]">
                  Laporan Individu: {selectedStudentForDetail.playerName}
                </h3>
                <p className="text-xs text-slate-500 font-bold">
                  {selectedStudentForDetail.dateFormatted} • {selectedStudentForDetail.sifirChoice}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudentForDetail(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Markah</div>
                  <div className="text-base font-black text-slate-800">
                    {selectedStudentForDetail.score}/{selectedStudentForDetail.totalAnswered}
                  </div>
                </div>
                <div className="p-2 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Ketepatan</div>
                  <div className="text-base font-black text-emerald-600">
                    {selectedStudentForDetail.accuracy}%
                  </div>
                </div>
                <div className="p-2 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Tahap PBD</div>
                  <div className="text-base font-black text-indigo-600">
                    {selectedStudentForDetail.tpLevel}
                  </div>
                </div>
              </div>

              <div>
                <span className="text-xs font-black text-slate-700 block mb-1.5">
                  Senarai Kesilapan ({selectedStudentForDetail.mistakes.length}):
                </span>
                {selectedStudentForDetail.mistakes.length === 0 ? (
                  <div className="p-3 bg-emerald-50 rounded-xl text-center text-xs font-bold text-emerald-800">
                    Murid ini menjawab semua soalan dengan betul!
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {selectedStudentForDetail.mistakes.map((m, i) => (
                      <div
                        key={i}
                        className="p-2 bg-rose-50/60 rounded-xl border border-rose-100 flex items-center justify-between text-xs font-bold"
                      >
                        <span className="text-slate-800">
                          {m.num1} × {m.num2} = ?
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-rose-600">Jawab: {m.studentAnswer}</span>
                          <span className="text-emerald-700 font-black">Betul: {m.correctAnswer}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setSessionToDelete(selectedStudentForDetail)}
                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-black cursor-pointer flex items-center gap-1 border border-rose-200 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Padam Rekod Ini</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedStudentForDetail(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black cursor-pointer transition"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
