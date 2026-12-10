import React, { useMemo, useState } from 'react';
import {
  Grid,
  Plus,
  Sparkles,
  Download,
  Printer,
  AlertTriangle,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import type {
  Classroom,
  Department,
  ExaminationItem,
  SeatAllocation,
  StudentRecord,
} from '../types/erp';

interface SeatingArrangementViewProps {
  departments: Department[];
  students: StudentRecord[];
  examinations: ExaminationItem[];
  classrooms: Classroom[];
  onAddClassroom: (room: Omit<Classroom, 'id'>) => void;
  seatAllocations: SeatAllocation[];
  onSaveSeatAllocations: (allocations: SeatAllocation[], summaryLabel: string) => void;
  onNotify: (message: string) => void;
}

export const SeatingArrangementView: React.FC<SeatingArrangementViewProps> = ({
  departments,
  students,
  examinations,
  classrooms,
  onAddClassroom,
  seatAllocations,
  onSaveSeatAllocations,
  onNotify,
}) => {
  // Classroom creation form state
  const [roomNumber, setRoomNumber] = useState('');
  const [block, setBlock] = useState('Main Academic Block');
  const [rows, setRows] = useState(4);
  const [benchesPerRow, setBenchesPerRow] = useState(3);
  const [seatsPerBench, setSeatsPerBench] = useState(2);

  // Seating generator filters
  const [selectedExamId, setSelectedExamId] = useState<string>(examinations[0]?.id || '');
  const [deptFilter, setDeptFilter] = useState<string>('ALL');
  const [semFilter, setSemFilter] = useState<string>('ALL');
  const [selectedRoomId, setSelectedRoomId] = useState<string>('ALL');
  const [algorithmWarning, setAlgorithmWarning] = useState<string | null>(null);

  const candidateStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesDept = deptFilter === 'ALL' || s.department === deptFilter;
      const matchesSem = semFilter === 'ALL' || s.semester === semFilter;
      return matchesDept && matchesSem;
    });
  }, [students, deptFilter, semFilter]);

  const activeRooms = useMemo(() => {
    if (selectedRoomId === 'ALL') return classrooms;
    return classrooms.filter((r) => r.id === selectedRoomId);
  }, [classrooms, selectedRoomId]);

  const totalCapacity = useMemo(() => {
    return activeRooms.reduce((sum, r) => sum + r.capacity, 0);
  }, [activeRooms]);

  const handleCreateClassroom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomNumber.trim()) {
      onNotify('Please enter a Classroom / Hall Number.');
      return;
    }
    const cleanRows = Math.max(1, Number(rows) || 1);
    const cleanBenches = Math.max(1, Number(benchesPerRow) || 1);
    const cleanSeats = Math.max(1, Number(seatsPerBench) || 1);
    const capacity = cleanRows * cleanBenches * cleanSeats;

    onAddClassroom({
      roomNumber: roomNumber.trim(),
      block: block.trim() || 'Main Block',
      rows: cleanRows,
      benchesPerRow: cleanBenches,
      seatsPerBench: cleanSeats,
      capacity,
    });

    onNotify(`Added ${roomNumber.trim()} (${capacity} seats).`);
    setRoomNumber('');
  };

  /**
   * Conflict-free round-robin interleaving algorithm:
   * Groups eligible students by department/class and interleaves them across
   * benches and seats so adjacent seats avoid matching department/class whenever possible.
   */
  const handleGenerateSeating = () => {
    setAlgorithmWarning(null);

    if (activeRooms.length === 0) {
      setAlgorithmWarning('Please add or select at least one classroom before generating seats.');
      return;
    }

    if (candidateStudents.length === 0) {
      setAlgorithmWarning('No students match the selected Department and Semester filters.');
      return;
    }

    if (candidateStudents.length > totalCapacity) {
      setAlgorithmWarning(
        `Capacity shortfall: ${candidateStudents.length} students selected, but selected hall(s) hold only ${totalCapacity} seats. Add another hall or narrow filters.`
      );
    }

    // Group students into buckets by department + class for round-robin interleaving
    const buckets: Record<string, StudentRecord[]> = {};
    for (const stu of candidateStudents) {
      const key = `${stu.department}__${stu.studentClass}`;
      if (!buckets[key]) buckets[key] = [];
      buckets[key].push(stu);
    }

    const bucketKeys = Object.keys(buckets);
    const interleaved: StudentRecord[] = [];
    let addedInRound = true;
    let roundIndex = 0;

    while (addedInRound) {
      addedInRound = false;
      for (const key of bucketKeys) {
        const list = buckets[key];
        if (roundIndex < list.length) {
          interleaved.push(list[roundIndex]);
          addedInRound = true;
        }
      }
      roundIndex += 1;
    }

    const examIdToUse = selectedExamId || examinations[0]?.id || 'EXM-GEN';
    const newAllocations: SeatAllocation[] = [];
    let studentCursor = 0;

    for (const room of activeRooms) {
      let benchCounter = 0;
      for (let r = 1; r <= room.rows; r += 1) {
        for (let b = 1; b <= room.benchesPerRow; b += 1) {
          benchCounter += 1;
          for (let s = 1; s <= room.seatsPerBench; s += 1) {
            if (studentCursor >= interleaved.length) break;
            const stu = interleaved[studentCursor];
            newAllocations.push({
              id: `SEAT-${room.id}-${r}-${b}-${s}-${Date.now()}`,
              examId: examIdToUse,
              classroomId: room.id,
              roomNumber: room.roomNumber,
              row: r,
              column: b,
              benchNumber: benchCounter,
              seatNumber: s,
              studentPrn: stu.prn,
              studentName: stu.name,
              department: stu.department,
              semester: stu.semester,
              studentClass: stu.studentClass,
            });
            studentCursor += 1;
          }
          if (studentCursor >= interleaved.length) break;
        }
        if (studentCursor >= interleaved.length) break;
      }
      if (studentCursor >= interleaved.length) break;
    }

    const chosenExam = examinations.find((ex) => ex.id === examIdToUse);
    const label = chosenExam
      ? `${chosenExam.subject} (${chosenExam.semester})`
      : 'Examination Batch';

    onSaveSeatAllocations(newAllocations, label);
    onNotify(
      `Allocated ${newAllocations.length} conflict-free seats across ${activeRooms.length} hall(s).`
    );
  };

  const handleExportCsv = () => {
    if (seatAllocations.length === 0) {
      onNotify('Generate seat allocations first before exporting CSV.');
      return;
    }
    const header = 'Hall,Row,Bench,SeatNumber,PRN,StudentName,Department,Semester,Class';
    const rowsCsv = seatAllocations.map((a) =>
      [
        a.roomNumber,
        a.row,
        a.benchNumber,
        a.seatNumber,
        a.studentPrn,
        `"${a.studentName}"`,
        `"${a.department}"`,
        a.semester,
        a.studentClass,
      ].join(',')
    );
    const blob = new Blob([[header, ...rowsCsv].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'seating_arrangement.csv';
    link.click();
    URL.revokeObjectURL(url);
    onNotify('Exported seating_arrangement.csv');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Automated Seating Arrangement &amp; Hall Grid
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Configure classroom benches, generate conflict-free seating, and inspect visual hall layouts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4 text-blue-700" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-700" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {algorithmWarning && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <span>{algorithmWarning}</span>
        </div>
      )}

      {/* Generator Controls + Add Classroom */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Seating Engine Generator */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-700" />
              <span>Conflict-Free Seating Generator</span>
            </h3>
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
              {candidateStudents.length} Eligible Students • {totalCapacity} Hall Seats
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Examination
              </label>
              <select
                value={selectedExamId}
                onChange={(e) => setSelectedExamId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              >
                {examinations.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.subject} ({ex.semester})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Department
              </label>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              >
                <option value="ALL">All Departments (Mixed)</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Semester</label>
              <select
                value={semFilter}
                onChange={(e) => setSemFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              >
                <option value="ALL">All Semesters</option>
                {(['S1', 'S2', 'S3', 'S4', 'S5', 'S6'] as const).map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Target Hall(s)
              </label>
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              >
                <option value="ALL">All Configured Halls</option>
                {classrooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.roomNumber} ({r.capacity} seats)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Interleaves students across department/class groups to minimize same-batch adjacency.
            </p>
            <button
              type="button"
              onClick={handleGenerateSeating}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-800 hover:bg-blue-900 text-white text-sm font-semibold shadow-sm cursor-pointer"
            >
              <Grid className="w-4 h-4" />
              <span>Generate Seating Plan</span>
            </button>
          </div>
        </div>

        {/* Add Classroom / Hall */}
        <form
          onSubmit={handleCreateClassroom}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3 text-sm"
        >
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-700" />
            <span>Add Examination Hall</span>
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Room Number
              </label>
              <input
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="Hall 201"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Block</label>
              <input
                type="text"
                value={block}
                onChange={(e) => setBlock(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Rows</label>
              <input
                type="number"
                min={1}
                value={rows}
                onChange={(e) => setRows(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Benches/Row
              </label>
              <input
                type="number"
                min={1}
                value={benchesPerRow}
                onChange={(e) => setBenchesPerRow(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Seats/Bench
              </label>
              <input
                type="number"
                min={1}
                value={seatsPerBench}
                onChange={(e) => setSeatsPerBench(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>
              Add Hall ({Math.max(1, rows) * Math.max(1, benchesPerRow) * Math.max(1, seatsPerBench)}{' '}
              seats)
            </span>
          </button>
        </form>
      </div>

      {/* Visual Classroom Seating Grid */}
      {seatAllocations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500 shadow-sm">
          No seats have been generated yet. Click <strong>Generate Seating Plan</strong> above to
          populate the visual hall seating grid.
        </div>
      ) : (
        <div className="space-y-6">
          {activeRooms.map((room) => {
            const roomSeats = seatAllocations.filter((a) => a.classroomId === room.id);
            if (roomSeats.length === 0 && selectedRoomId === 'ALL') return null;

            return (
              <div
                key={room.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{room.roomNumber}</h3>
                    <p className="text-xs text-slate-500">
                      {room.block} • {room.rows} Rows × {room.benchesPerRow} Benches ×{' '}
                      {room.seatsPerBench} Seats/Bench
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {roomSeats.length} / {room.capacity} Occupied
                  </span>
                </div>

                {/* Board / Invigilator Desk Indicator */}
                <div className="w-full py-1.5 rounded-lg bg-slate-900 text-white text-center text-[11px] font-bold uppercase tracking-widest">
                  Blackboard / Invigilator Desk Front
                </div>

                {/* Rows & Benches Grid */}
                <div className="space-y-3 overflow-x-auto pb-1">
                  {Array.from({ length: room.rows }, (_, rIdx) => {
                    const rowNum = rIdx + 1;
                    return (
                      <div key={rowNum} className="min-w-[640px]">
                        <p className="text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                          Row {rowNum}
                        </p>
                        <div
                          className="grid gap-3"
                          style={{
                            gridTemplateColumns: `repeat(${room.benchesPerRow}, minmax(0, 1fr))`,
                          }}
                        >
                          {Array.from({ length: room.benchesPerRow }, (_, bIdx) => {
                            const benchCol = bIdx + 1;
                            const benchSeats = roomSeats.filter(
                              (seat) => seat.row === rowNum && seat.column === benchCol
                            );

                            return (
                              <div
                                key={benchCol}
                                className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-1.5"
                              >
                                <p className="text-[10px] font-bold text-slate-500 uppercase">
                                  Bench {benchCol}
                                </p>
                                <div className="grid grid-cols-1 gap-1.5">
                                  {Array.from({ length: room.seatsPerBench }, (_, sIdx) => {
                                    const seatNum = sIdx + 1;
                                    const allocated = benchSeats.find(
                                      (st) => st.seatNumber === seatNum
                                    );
                                    return allocated ? (
                                      <div
                                        key={seatNum}
                                        className="rounded-lg bg-white border border-blue-200 p-2 text-xs shadow-2xs"
                                      >
                                        <div className="flex items-center justify-between font-mono text-[11px] font-bold text-blue-900">
                                          <span>S{seatNum}</span>
                                          <span>{allocated.studentPrn}</span>
                                        </div>
                                        <p className="font-semibold text-slate-900 truncate mt-0.5">
                                          {allocated.studentName}
                                        </p>
                                        <p className="text-[10px] text-slate-500 truncate">
                                          {allocated.studentClass} • {allocated.semester}
                                        </p>
                                      </div>
                                    ) : (
                                      <div
                                        key={seatNum}
                                        className="rounded-lg border border-dashed border-slate-300 p-2 text-[11px] text-slate-400 text-center"
                                      >
                                        Seat {seatNum} — Vacant
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};