"use client";

import { useEffect, useState } from "react";

export default function ServiceStatus() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((response) => setStatus(response.ok ? "online" : "offline"))
      .catch(() => setStatus("offline"));
  }, []);

  const label = {
    checking: "CHECKING SERVICE",
    online: "SERVICE CONNECTED",
    offline: "SERVICE UNAVAILABLE",
  }[status];

  return (
    <span className="service-status">
      <i className={status} /> {label}
    </span>
  );
}
