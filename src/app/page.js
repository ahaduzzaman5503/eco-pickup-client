"use client";
import { useEffect, useState } from "react";

export default function Home() {
  const [status, setStatus] = useState("Checking server...");

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/health`)
      .then((res) => res.json())
      .then((data) =>
        setStatus(data.db ? "Server and database connected" : "Database not connected")
      )
      .catch(() => setStatus("Cannot reach server"));
  }, []);

  return <main className="p-8 text-xl">{status}</main>;
}
