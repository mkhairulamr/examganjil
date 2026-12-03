import React, { useMemo, useState } from 'react';
import {
  LogOut,
  Download,
  Printer,
  Search,
  Cpu,
  Code2,
  Users,
  Crown,
  Medal,
  Trophy,
} from 'lucide-react';
import {
  GRADE_LEVELS,
  SUBJECTS,
  buildCsvContent,
  computeSubjectRanking,
  formatScore,
  getSchoolInfo,
  getScorePredicate,
  type GradeLevel,
  type RankedStudentRow,
  type SubjectKey,
} from '@/src/utils/ranking';

interface AdminDashboardProps {
  onLogout: () => void;
}

function getPodiumTierMeta(rank: number | null, positionIndex: number) {
  const effectiveRank = rank ?? positionIndex + 1;
  if (effectiveRank === 1) {
    return {
      title: 'Peringkat 1 · Terbaik Angkatan',
      topLineClass: 'bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-600',
      borderClass: 'border-amber-200',
      iconWrapClass: 'bg-amber-50 text-amber-700',
      rankTextClass: 'text-amber-700',
      icon: <Crown className="h-5 w-5" aria-hidden="true" />,
    };
  }
  if (effectiveRank === 2) {
    return {
      title: 'Peringkat 2 Angkatan',
      topLineClass: 'bg-gradient-to-r from-slate-400 via-slate-300 to-slate-500',
      borderClass: 'border-slate-300',
      iconWrapClass: 'bg-slate-100 text-slate-700',
      rankTextClass: 'text-slate-700',
      icon: <Medal className="h-5 w-5" aria-hidden="true" />,
    };
  }
  return {
    title: `Peringkat ${effectiveRank} Angkatan`,
    topLineClass: 'bg-gradient-to-r from-orange-600 via-amber-500 to-orange-700',
    borderClass: 'border-orange-200',
    iconWrapClass: 'bg-orange-50 text-orange-700',
    rankTextClass: 'text-orange-800',
    icon: <Medal className="h-5 w-5" aria-hidden="true" />,
  };
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const school = getSchoolInfo();
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(7);
  const [selectedSubject, setSelectedSubject] = useState<SubjectKey>('informatika');
  const [selectedRombel, setSelectedRombel] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const summary = useMemo(
    () => computeSubjectRanking(selectedGrade, selectedSubject),
    [selectedGrade, selectedSubject]
  );

  // Top 3 podium entries (honoring tied competition ranks accurately)
  const podiumEntries: RankedStudentRow[] = useMemo(
    () => summary.rows.filter((row) => row.rank !== null).slice(0, 3),
    [summary.rows]
  );

  const activeRombel =
    selectedRombel === 'ALL' || summary.rombelList.includes(selectedRombel)
      ? selectedRombel
      : 'ALL';

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return summary.rows.filter((row) => {
      const matchesRombel = activeRombel === 'ALL' || row.kelas === activeRombel;
      const matchesSearch =
        !q ||
        row.nama.toLowerCase().includes(q) ||
        row.nisn.toLowerCase().includes(q) ||
        row.kelas.toLowerCase().includes(q);
      return matchesRombel && matchesSearch;
    });
  }, [summary.rows, activeRombel, searchQuery]);

  const handleGradeChange = (grade: GradeLevel) => {
    setSelectedGrade(grade);
    setSelectedRombel('ALL');
  };

  const handleExportCsv = () => {
    const csvContent = buildCsvContent(summary);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const subjectSlug =
      selectedSubject === 'informatika' ? 'Informatika' : 'Web_Programming';
    link.href = url;
    link.setAttribute(
      'download',
      `Rekap_Peringkat_${subjectSlug}_Kelas_${selectedGrade}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const printedDate = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
  }).format(new Date());

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones */}
      <header className="no-print w-full border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
          <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            {school.namaSekolah}
          </span>

          <div className="hidden md:flex items-center gap-3 text-sm text-slate-500">
            <span>Panel Administrator</span>
            <span aria-hidden="true">·</span>
            <span>{school.semester}</span>
            <span aria-hidden="true">·</span>
            <span>{school.tahunAjaran}</span>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap shrink-0"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Print-only Header */}
      <div className="hidden print-only px-4 pt-2 pb-4 border-b border-slate-300">
        <p className="text-xs font-medium text-slate-600">
          {school.namaSekolah} · {school.semester} · Tahun Ajaran {school.tahunAjaran}
        </p>
        <h1 className="mt-1 text-xl font-bold text-slate-900">
          Rekap Peringkat Nilai {summary.subject.label} — Kelas {selectedGrade}
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Dicetak pada {printedDate} · Total Peserta Dinilai: {summary.totalRankedParticipants}{' '}
          dari {summary.totalStudentsInGrade} siswa
        </p>
      </div>

      {/* Main Content */}
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          {/* Prestigious Royal Header Banner */}
          <section
            aria-label="Ringkasan utama dashboard"
            className="no-print relative overflow-hidden rounded-xl bg-slate-900 text-white"
          >
            <div
              className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-600"
              aria-hidden="true"
            />

            <svg
              aria-hidden="true"
              viewBox="0 0 240 240"
              className="pointer-events-none absolute -right-10 -top-8 h-56 w-56 text-amber-400/10"
              fill="none"
            >
              <circle cx="120" cy="120" r="96" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="120" cy="120" r="72" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
              <path
                d="M120 36L138 92H196L149 126L167 182L120 148L73 182L91 126L44 92H102L120 36Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>

            <div className="relative flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-amber-300">
                  <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-semibold">
                    Kehormatan Akademik · {school.semester} {school.tahunAjaran}
                  </span>
                </div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Peringkat {summary.subject.label} — Kelas {selectedGrade}
                </h1>
                <p className="max-w-xl text-sm text-slate-300">
                  Rekapitulasi resmi nilai ujian, jajaran peraih peringkat terbaik angkatan,
                  serta ekspor laporan lengkap untuk wali kelas dan arsip sekolah.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  <span>Export CSV / Excel</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>Cetak (Print)</span>
                </button>
              </div>
            </div>
          </section>

          {/* Filters Toolbar: Grade Level + Subject Tabs */}
          <section
            aria-label="Filter jenjang dan mata pelajaran"
            className="no-print mt-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {/* Grade Level Filter */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                <span className="text-sm font-medium text-slate-700 whitespace-nowrap shrink-0">
                  Jenjang Kelas
                </span>
                <div
                  role="tablist"
                  aria-label="Filter jenjang kelas"
                  className="inline-flex rounded-lg bg-slate-100 p-1"
                >
                  {GRADE_LEVELS.map((grade) => {
                    const isActive = selectedGrade === grade;
                    return (
                      <button
                        key={grade}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleGradeChange(grade)}
                        className={`min-h-[38px] rounded-md px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Kelas {grade}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Subject Filter */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                <span className="text-sm font-medium text-slate-700 whitespace-nowrap shrink-0">
                  Mata Pelajaran
                </span>
                <div
                  role="tablist"
                  aria-label="Filter mata pelajaran"
                  className="inline-flex rounded-lg bg-slate-100 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedSubject === 'informatika'}
                    onClick={() => setSelectedSubject('informatika')}
                    className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selectedSubject === 'informatika'
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Cpu className="h-4 w-4" aria-hidden="true" />
                    <span>{SUBJECTS.informatika.label}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedSubject === 'webProgramming'}
                    onClick={() => setSelectedSubject('webProgramming')}
                    className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selectedSubject === 'webProgramming'
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Code2 className="h-4 w-4" aria-hidden="true" />
                    <span>{SUBJECTS.webProgramming.label}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Podium Terbaik Angkatan (Hall of Fame Top 3) */}
          {podiumEntries.length > 0 ? (
            <section aria-label="Podium peraih nilai terbaik angkatan" className="mt-6">
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <Crown className="h-4 w-4 text-amber-600 shrink-0" aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-slate-900">
                    Podium Terbaik {summary.subject.label} · Kelas {selectedGrade}
                  </h2>
                </div>
                <span className="text-xs text-slate-500">
                  Berdasarkan nilai tertinggi 1 angkatan
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {podiumEntries.map((entry, idx) => {
                  const meta = getPodiumTierMeta(entry.rank, idx);
                  return (
                    <article
                      key={entry.nisn}
                      className={`print-clean-card overflow-hidden rounded-xl border bg-white ${meta.borderClass}`}
                    >
                      <div className={`h-1.5 w-full ${meta.topLineClass}`} aria-hidden="true" />
                      <div className="p-5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`flex h-9 w-9 items-center justify-center rounded-lg shrink-0 ${meta.iconWrapClass}`}
                            >
                              {meta.icon}
                            </div>
                            <span className={`text-xs font-semibold ${meta.rankTextClass}`}>
                              {meta.title}
                            </span>
                          </div>
                          <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                            {formatScore(entry.score)}
                          </span>
                        </div>

                        <div className="mt-4 border-t border-slate-100 pt-3.5">
                          <h3 className="truncate text-base font-bold text-slate-900">
                            {entry.nama}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">
                            {entry.kelas} · <span className="font-mono tabular-nums">{entry.nisn}</span>
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ) : (
            <section
              aria-label="Informasi ketersediaan nilai"
              className="mt-6 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600"
            >
              Belum ada siswa yang tercatat memiliki nilai pada mata pelajaran{' '}
              <span className="font-semibold text-slate-900">{summary.subject.label}</span> di{' '}
              <span className="font-semibold text-slate-900">Kelas {selectedGrade}</span>.
            </section>
          )}

          {/* 4-Column Summary Strip */}
          <section
            aria-label="Ringkasan statistik angkatan"
            className="print-clean-card mt-6 grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-4 sm:divide-y-0 sm:divide-x"
          >
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Peserta Dinilai</p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {summary.totalRankedParticipants}{' '}
                <span className="text-sm font-normal text-slate-500">
                  / {summary.totalStudentsInGrade} siswa
                </span>
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Nilai Tertinggi</p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-amber-700 tabular-nums">
                {formatScore(summary.highestScore)}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Rata-rata Kelas {selectedGrade}</p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-blue-700 tabular-nums">
                {summary.averageScore !== null ? summary.averageScore.toFixed(1) : '-'}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Nilai Terendah</p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {formatScore(summary.lowestScore)}
              </p>
            </div>
          </section>

          {/* Ranking Table Container */}
          <section
            aria-label="Tabel peringkat siswa"
            className="print-clean-card mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            {/* Table Toolbar */}
            <div className="no-print flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900">
                  Daftar Peringkat {summary.subject.label} · Kelas {selectedGrade}
                </h2>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <label htmlFor="rombel-filter" className="sr-only">
                  Filter Rombel
                </label>
                <select
                  id="rombel-filter"
                  value={activeRombel}
                  onChange={(e) => setSelectedRombel(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                >
                  <option value="ALL">Semua Rombel Kelas {selectedGrade}</option>
                  {summary.rombelList.map((rombel) => (
                    <option key={rombel} value={rombel}>
                      Rombel {rombel}
                    </option>
                  ))}
                </select>

                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama atau NISN..."
                    aria-label="Cari nama siswa atau NISN"
                    className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 sm:w-56"
                  />
                </div>
              </div>
            </div>

            {/* Responsive Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                    <th scope="col" className="w-28 px-5 py-3.5">
                      Peringkat
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      NISN
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Nama Siswa
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Kelas/Rombel
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Nilai
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-12 text-center text-sm text-slate-500"
                      >
                        Tidak ada data siswa yang sesuai dengan filter pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row) => {
                      const hasRank = row.rank !== null;
                      const isRankOne = row.rank === 1;
                      const isRankTwo = row.rank === 2;
                      const isRankThree = row.rank === 3;
                      return (
                        <tr
                          key={row.nisn}
                          className={`transition-colors hover:bg-slate-50/80 ${
                            isRankOne ? 'bg-amber-50/35' : ''
                          }`}
                        >
                          <td className="px-5 py-3.5 font-mono tabular-nums">
                            {hasRank ? (
                              <span className="inline-flex items-center gap-1.5">
                                {isRankOne && (
                                  <Crown
                                    className="h-4 w-4 text-amber-600 shrink-0"
                                    aria-hidden="true"
                                  />
                                )}
                                {isRankTwo && (
                                  <Medal
                                    className="h-4 w-4 text-slate-600 shrink-0"
                                    aria-hidden="true"
                                  />
                                )}
                                {isRankThree && (
                                  <Medal
                                    className="h-4 w-4 text-orange-700 shrink-0"
                                    aria-hidden="true"
                                  />
                                )}
                                <span
                                  className={
                                    isRankOne
                                      ? 'font-bold text-amber-700'
                                      : isRankTwo
                                        ? 'font-bold text-slate-800'
                                        : isRankThree
                                          ? 'font-bold text-orange-800'
                                          : 'font-medium text-slate-700'
                                  }
                                >
                                  {row.rank}
                                </span>
                              </span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 font-mono text-slate-600 tabular-nums">
                            {row.nisn}
                          </td>
                          <td className="px-5 py-3.5 font-medium text-slate-900">
                            {row.nama}
                          </td>
                          <td className="px-5 py-3.5 text-slate-700">{row.kelas}</td>
                          <td className="px-5 py-3.5 text-right">
                            <span
                              className={`font-mono font-semibold tabular-nums ${
                                isRankOne
                                  ? 'text-amber-700'
                                  : row.score !== null
                                    ? 'text-slate-900'
                                    : 'text-slate-400'
                              }`}
                            >
                              {formatScore(row.score)}
                            </span>
                            {row.score === null && (
                              <span className="ml-2 text-xs text-slate-400">
                                ({getScorePredicate(row.score)})
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer Note */}
            <div className="border-t border-slate-200 bg-slate-50/60 px-5 py-3 text-xs text-slate-500 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Peringkat dihitung otomatis untuk seluruh siswa Kelas {selectedGrade} pada mata
                pelajaran {summary.subject.label}. Nilai sama memperoleh peringkat yang sama.
              </span>
              <span className="font-mono tabular-nums shrink-0">
                Menampilkan {filteredRows.length} baris
              </span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
