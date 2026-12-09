"use client";
import styles from "./page.module.css";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type RecordItem = {
  id: number;
  exercise_id: number;
  date: string;
  weight: number;
  reps: number;
  sets: number;
  memo: string;
};

const today = () => new Date().toLocaleDateString("sv-SE")

export default function RecordPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const [exerciseId, setExerciseId] = useState<string | null>(null);
  const [date, setDate] = useState(today());
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");
  const [sets, setSets] = useState("");
  const [memo, setMemo] = useState("");
  useEffect(() => {
    const resolveParams = async () => {
      const { id } = await params;
      setExerciseId(id);
    };
    resolveParams();
  }, [params]);

  const [records, setRecords] = useState<RecordItem[]>([]);
  const [showlist, setShowlist] = useState(false);

  //タイマー機能
  const [seconds, setSeconds] = useState(90);
  const [preset, setPreset] = useState(60);
  const [running, setRunning] = useState(false);
  const isActive = running && seconds > 0;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;

  useEffect(() => {
    if (!isActive) return;
    const id = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000)
    return () => clearInterval(id);
  }, [isActive]);

 

  const fetchRecords = async () => {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `http://localhost:3001/api/records/${exerciseId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    const data = await response.json();
    if (!response.ok) {
      return;
    }
    setRecords(data);
  };

useEffect(() => {
  const token = localStorage.getItem("token");
  if (!token) {
    router.push("/login");
    return;
  }
  if (exerciseId) {
    fetchRecords();
  }
}, [exerciseId, router]);

  //  記録追加
  const handleAddRecords = async () => {
    if (!date || !weight || !reps || !sets) {
      alert("日付・重量・回数・セット数を入力してください");
      return
    }
    const token = localStorage.getItem("token");
    const response = await fetch("http://localhost:3001/api/records", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        exercise_id: Number(exerciseId),
        date,
        weight: Number(weight),
        reps: Number(reps),
        sets: Number(sets),
        memo,
      }),
    });
    const data = await response.json();

    if (!response.ok) {
      alert(data.error);
      return;
    }
    setDate(today());
    setMemo("");
    setWeight("");
    setReps("");
    setSets("");
    fetchRecords();
  };

  // 削除機能
  const handleDeleteRecord = async (id: number) => {
    const token = localStorage.getItem("token");
    const response = await fetch(`http://localhost:3001/api/records/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      alert("削除に失敗しました");
      return;
    }
    fetchRecords();
  };

  // 記録編集更新用
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editWeight, setEditWeight] = useState("");
  const [editReps, setEditReps] = useState("");
  const [editSets, setEditSets] = useState("");
  const [editMemo, setEditMemo] = useState("");

  const handleUpdateRecord = async (id: number) => {
    const token = localStorage.getItem("token");
    const response = await fetch(`http://localhost:3001/api/records/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        date: editDate,
        weight: Number(editWeight),
        reps: Number(editReps),
        sets: Number(editSets),
        memo: editMemo,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      alert(data.error);
      return;
    }
    setEditingId(null);
    setEditDate("");
    setEditWeight("");
    setEditReps("");
    setEditSets("");
    setEditMemo("");
    fetchRecords();
  };

  return (
    <div className={styles.container}>
      <label>
        <input
        type="checkbox"
        checked={showlist}
        onChange={(e) => setShowlist(e.target.checked)}  
        />
        記録を表示
      </label>
      {showlist && (
      <ul className={styles.list}>
        {records.map((record) => {
          return (
            <li className={styles.card} key={record.id}>
              {editingId === record.id ? (
                <>
                  <input
                    className={styles.input}
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                  />
                  <input
                    className={styles.input}
                    type="number"
                    placeholder="重量(kg)"
                    value={editWeight}
                    onChange={(e) => setEditWeight(e.target.value)}
                  />
                  <input
                    className={styles.input}
                    type="number"
                    placeholder="回数"
                    value={editReps}
                    onChange={(e) => setEditReps(e.target.value)}
                  />
                  <input
                    className={styles.input}
                    type="number"
                    placeholder="セット数"
                    value={editSets}
                    onChange={(e) => setEditSets(e.target.value)}
                  />
                  <input
                    className={styles.input}
                    type="text"
                    placeholder="メモ"
                    value={editMemo}
                    onChange={(e) => setEditMemo(e.target.value)}
                  />
                  <button className={styles.button} onClick={() => handleUpdateRecord(record.id)}>
                    完了
                  </button>
                </>
              ) : (
                <>
                  {" "}
                  {record.date}: {record.weight}kg × {record.reps}回 ×{" "}
                  {record.sets}
                  セット
                  <span>（総負荷 {record.weight * record.reps * record.sets} kg）</span>
                  <button
                    className={styles.subButton}
                    onClick={() => {
                      setEditingId(record.id);
                      setEditDate(record.date);
                      setEditWeight(String(record.weight));
                      setEditReps(String(record.reps));
                      setEditSets(String(record.sets));
                      setEditMemo(record.memo);
                    }}
                  >
                    編集
                  </button>
                  <button className={styles.dangerButton} onClick={() => handleDeleteRecord(record.id)}>
                    削除
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>
      )}
      <div className={styles.form}>
        <input
          className={styles.input}
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <input
          className={styles.input}
          type="number"
          placeholder="重量(kg)"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
        />
        <input
          className={styles.input}
          type="number"
          placeholder="回数"
          value={reps}
          onChange={(e) => setReps(e.target.value)}
        />
        <input
          className={styles.input}
          type="number"
          placeholder="セット数"
          value={sets}
          onChange={(e) => setSets(e.target.value)}
        />
        <input
          className={styles.input}
          type="text"
          placeholder="メモ"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
        />
        <button className={styles.button} onClick={handleAddRecords}>追加</button>
      </div>
      <p className={styles.timer}>
        休憩タイマー： {String(minutes).padStart(2, "0")}:
        {String(rest).padStart(2, "0")}
      </p>
      <div>
        {[30, 60, 90, 120].map((s) => (
          <button
          key={s}
          className={styles.button}
          onClick={() => {
            setPreset(s);
            setSeconds(s);
            setRunning(false);
          }}
          >
            {s}秒
          </button>
        ))}
      </div>
      <button className={styles.button} onClick={() => setRunning(!running)}>
          {isActive ? "一時停止" : "スタート"}
      </button>
      <button
      className={styles.subButton}
      onClick={() => {
        setRunning(false);
        setSeconds(preset);
      }}
      >
        リセット
      </button>
    </div>
  );
}
