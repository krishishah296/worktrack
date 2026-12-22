"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

type FormData = { applicant: string; location: string };
type Permit = FormData & { id: number; status: string };

const fields = [
  { name: "applicant", label: "Applicant name" },
  { name: "location", label: "Work location" },
] as const;

export default function Home() {
  const [permits, setPermits] = useState<Permit[]>([]);
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>();

  async function load() {
    const res = await fetch("/api/permits");
    if (res.ok) setPermits(await res.json());
  }

  useEffect(() => {
    fetch("/api/permits")
      .then((res) => (res.ok ? res.json() : []))
      .then(setPermits);
  }, []);

  async function onSubmit(data: FormData) {
    const res = await fetch("/api/permits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) return setMessage("Could not submit. Please try again.");
    reset();
    setMessage("Permit submitted.");
    await load();
  }

  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-bold">Road Work Permits</h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="my-6 space-y-4">
        {fields.map(({ name, label }) => (
          <div key={name}>
            <label htmlFor={name} className="block">{label}</label>
            <input
              id={name}
              className="w-full rounded border p-2"
              aria-invalid={!!errors[name]}
              aria-describedby={errors[name] ? `${name}-error` : undefined}
              {...register(name, {
                validate: (v) => v.trim() !== "" || `${label} is required`,
              })}
            />
            {errors[name] && (
              <p id={`${name}-error`} role="alert">{errors[name]?.message}</p>
            )}
          </div>
        ))}
        <button disabled={isSubmitting} className="rounded border px-4 py-2">
          Submit permit
        </button>
        <p role="status">{message}</p>
      </form>

      <h2 className="text-xl font-semibold">Submitted permits</h2>
      <ul>
        {permits.map((p) => (
          <li key={p.id}>{p.applicant}, {p.location} ({p.status})</li>
        ))}
      </ul>
    </main>
  );
}