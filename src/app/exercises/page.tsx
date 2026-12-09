"use client";
import styles from "./page.module.css";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type Exercise = {
  id: number;
  user_id: number;
  name: string;
  created_at: string;
};

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [name, setName] = useState("");
  const router = useRouter();
  const fetchExercises = async () => {
    const token = localStorage.getItem("token");

    const response = await fetch("http://localhost:3001/api/exercise", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await response.json();
    if (!response.ok) {
      return;
    }
    setExercises(data);
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchExercises();
  }, [router]);

  const handleAddExercise = async () => {
    const token = localStorage.getItem("token");
    const response = await fetch("http://localhost:3001/api/exercise", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name }),
    });
    const data = await response.json();

    if (!response.ok) {
      alert(data.error);
      return;
    }
    setName("");
    fetchExercises();
  };

  // 削除
  const handleDelete = async (id: number) => {
    const token = localStorage.getItem("token");
    const response = await fetch(`http://localhost:3001/api/exercise/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      alert("削除に失敗しました");
      return;
    }
    fetchExercises();
  };

  //ログアウト
  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  }
  // 編集
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  const handleUpdate = async (id: number) => {
    const token = localStorage.getItem("token");
    const response = await fetch(`http://localhost:3001/api/exercise/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name: editName }),
    });
    const data = await response.json();
    if (!response.ok) {
      alert(data.error);
      return;
    }
    setEditingId(null);
    setEditName("");
    fetchExercises();
  };

  return (
    <div className={styles.container}>
      <h1>種目一覧</h1>
      <button onClick={handleLogout}>
        ログアウト
      </button>
      <ul className={styles.list}>
        {exercises.map((exercise) => (
          <li key={exercise.id} className={styles.card}>
            {editingId === exercise.id ? (
              <>
                <input
                  className={styles.input}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
                <button className={styles.button} onClick={() => handleUpdate(exercise.id)}>保存</button>
              </>
            ) : (
              <>
                <Link href={`/exercises/${exercise.id}`}>{exercise.name}</Link>
                <button
                className={styles.subButton}
                  onClick={() => {
                    setEditingId(exercise.id);
                    setEditName(exercise.name);
                  }}
                >
                  編集
                </button>
                <button className={styles.dangerButton} onClick={() => handleDelete(exercise.id)}>削除</button>
              </>
            )}
          </li>
        ))}
      </ul>
      <div className={styles.form}>
        <input
          className={styles.input}
          type="text"
          placeholder="種目名"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className={styles.button} onClick={handleAddExercise}>追加</button>
      </div>
    </div>
  );
}
