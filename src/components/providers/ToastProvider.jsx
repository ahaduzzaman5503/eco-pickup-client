"use client";

import { ToastContainer } from "react-toastify";

export default function ToastProvider() {
  return (
    <ToastContainer
      position="top-right"
      autoClose={4000}
      closeOnClick
      newestOnTop
      pauseOnFocusLoss
      pauseOnHover
      theme="light"
    />
  );
}
