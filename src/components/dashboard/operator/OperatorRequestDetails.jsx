"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import { uploadImage } from "@/lib/upload";

function formatStatus(status = "") {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : "Not set";
}

export default function OperatorRequestDetails() {
  const params = useParams();
  const [state, setState] = useState({
    loading: true,
    error: "",
    request: null,
  });
  const [schedule, setSchedule] = useState({
    scheduledPickupDate: "",
    scheduledTimeSlot: "",
  });
  const [collection, setCollection] = useState({
    categories: [],
    collectionProofImage: "",
    collectionNotes: "",
  });
  const [recycling, setRecycling] = useState([]);
  const [centers, setCenters] = useState([]);
  const [centerLoading, setCenterLoading] = useState(true);
  const [centerError, setCenterError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [proofFile, setProofFile] = useState(null);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [saving, setSaving] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    let cancelled = false;
    apiFetch(`/api/operator/requests/${params.id}`)
      .then((result) => {
        if (!cancelled) {
          const request = result.request;
          setState({ loading: false, error: "", request });
          setCollection({
            categories: request.categories.map((item) => ({
              categoryId: item.categoryId,
              actualWeight: item.actualWeight ?? "",
            })),
            collectionProofImage: request.collectionProofImage || "",
            collectionNotes: request.collectionNotes || "",
          });
          setRecycling(
            request.categories.map((item) => ({
              categoryId: item.categoryId,
              recyclableWeight: item.recyclableWeight ?? "",
              nonRecyclableWeight: item.nonRecyclableWeight ?? "",
              recyclingCenter: item.recyclingCenter || "",
              processingNotes: item.processingNotes || "",
            }))
          );
        }
      })
      .catch((error) => {
        if (!cancelled) {
          toast.error(error.message);
          setState({ loading: false, error: error.message, request: null });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, params.id]);

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/recycling-centers", { auth: false })
      .then((result) => {
        if (!cancelled) {
          setCenters(result.centers || []);
          setCenterError("");
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setCenterError(error.message);
          toast.error(error.message);
        }
      })
      .finally(() => {
        if (!cancelled) setCenterLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const action = async (path, body, successMessage) => {
    setSaving(true);
    try {
      await apiFetch(path, { method: "PATCH", body });
      toast.success(successMessage);
      setAttempt((value) => value + 1);
      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const submitCollection = async () => {
    setSaving(true);
    try {
      let proofImage = collection.collectionProofImage;
      if (proofFile) {
        setUploadingProof(true);
        try {
          proofImage = await uploadImage(proofFile);
        } finally {
          setUploadingProof(false);
        }
      }
      await apiFetch(`/api/operator/requests/${params.id}/collect`, {
        method: "PATCH",
        body: {
          ...collection,
          collectionProofImage: proofImage,
        },
      });
      toast.success("Collection details saved and final fee calculated.");
      setProofFile(null);
      setAttempt((value) => value + 1);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (state.loading) {
    return (
      <div className="space-y-4" aria-label="Loading request">
        <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-56 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }
  if (state.error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800"
      >
        {state.error}
      </div>
    );
  }

  const request = state.request;
  const scheduleValid =
    schedule.scheduledPickupDate >= today &&
    schedule.scheduledTimeSlot.trim().length > 0;
  const collectionValid =
    collection.categories.length === request.categories.length &&
    collection.categories.every((item) => {
      const weight = Number(item.actualWeight);
      return Number.isFinite(weight) && weight > 0;
    });
  const recyclingValid =
    recycling.length === request.categories.length &&
    request.categories.every((category) => {
      const item = recycling.find(
        (current) => current.categoryId === category.categoryId
      );
      if (!item || item.recyclableWeight === "" || item.nonRecyclableWeight === "") {
        return false;
      }
      const recyclableWeight = Number(item.recyclableWeight);
      const nonRecyclableWeight = Number(item.nonRecyclableWeight);
      return (
        Number.isFinite(recyclableWeight) &&
        Number.isFinite(nonRecyclableWeight) &&
        recyclableWeight >= 0 &&
        nonRecyclableWeight >= 0 &&
        Math.abs(
          recyclableWeight + nonRecyclableWeight - category.actualWeight
        ) <= 1e-6 &&
        (!item.recyclingCenter ||
          centers.some((center) => center.name === item.recyclingCenter))
      );
    });
  const allCategoriesProcessed =
    request.categories.length > 0 &&
    request.categories.every((category) => category.processingStatus === "PROCESSED");

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-green-950 to-emerald-700 p-6 text-white sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-green-100">
          Assigned collection
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">{request.requestNumber}</h1>
            <p className="mt-2 text-green-50">
              {request.customer?.name || "Customer"} ·{" "}
              {request.pickupAddress}
            </p>
          </div>
          <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold">
            {formatStatus(request.status)}
          </span>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-950">
            Request Information
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Check the customer and pickup details before taking action.
          </p>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <article className="rounded-xl bg-slate-50 p-4">
            <h3 className="font-semibold text-slate-900">Customer</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="text-slate-500">Name</dt>
                <dd className="font-medium text-slate-900">
                  {request.customer?.name || "Not available"}
                </dd>
              </div>
              {request.customer?.email && (
                <div>
                  <dt className="text-slate-500">Email</dt>
                  <dd className="break-all font-medium text-slate-900">
                    {request.customer.email}
                  </dd>
                </div>
              )}
              {request.customer?.phone && (
                <div>
                  <dt className="text-slate-500">Phone</dt>
                  <dd className="font-medium text-slate-900">
                    {request.customer.phone}
                  </dd>
                </div>
              )}
            </dl>
          </article>

          <article className="rounded-xl bg-slate-50 p-4">
            <h3 className="font-semibold text-slate-900">Pickup</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="text-slate-500">Address</dt>
                <dd className="font-medium text-slate-900">
                  {request.pickupAddress}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Area</dt>
                <dd className="font-medium text-slate-900">
                  {request.areaName}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Preferred date and time</dt>
                <dd className="font-medium text-slate-900">
                  {formatDate(request.preferredPickupDate)} ·{" "}
                  {request.preferredTimeSlot}
                </dd>
              </div>
              {request.scheduledPickupDate && (
                <div>
                  <dt className="text-slate-500">Confirmed pickup</dt>
                  <dd className="font-medium text-slate-900">
                    {formatDate(request.scheduledPickupDate)} ·{" "}
                    {request.scheduledTimeSlot}
                  </dd>
                </div>
              )}
            </dl>
          </article>
        </div>

        <article className="mt-4 rounded-xl border border-green-100 bg-green-50 p-4">
          <h3 className="font-semibold text-green-950">Waste categories</h3>
          <ul className="mt-3 divide-y divide-green-900/10">
            {request.categories.map((category) => (
              <li
                key={category.categoryId}
                className="flex flex-wrap justify-between gap-2 py-2 text-sm"
              >
                <span className="font-medium text-green-950">
                  {category.categoryName}
                </span>
                <span className="text-green-900">
                  Estimated: {category.estimatedWeight} kg · Saved price: ৳
                  {category.unitPrice}/kg
                  {category.actualWeight != null
                    ? ` · Actual: ${category.actualWeight} kg`
                    : ""}
                </span>
              </li>
            ))}
          </ul>
        </article>
        <div className="mt-4 rounded-xl border border-slate-200 p-4">
          <h3 className="font-semibold text-slate-900">Customer instructions</h3>
          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
            {request.instructions || "No additional instructions provided."}
          </p>
        </div>
      </section>

      {request.status === "APPROVED" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-xl font-semibold text-slate-950">
            Confirm Pickup Schedule
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Choose the confirmed pickup date and time slot for this customer.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-800">
              Confirmed pickup date
              <input
                type="date"
                min={today}
                required
                className="mt-1.5 w-full rounded-xl border border-slate-200 p-3"
                value={schedule.scheduledPickupDate}
                onChange={(event) =>
                  setSchedule((current) => ({
                    ...current,
                    scheduledPickupDate: event.target.value,
                  }))
                }
              />
            </label>
            <label className="text-sm font-medium text-slate-800">
              Pickup time slot
              <input
                required
                className="mt-1.5 w-full rounded-xl border border-slate-200 p-3"
                placeholder="e.g. 9:00 AM - 12:00 PM"
                value={schedule.scheduledTimeSlot}
                onChange={(event) =>
                  setSchedule((current) => ({
                    ...current,
                    scheduledTimeSlot: event.target.value,
                  }))
                }
              />
            </label>
          </div>
          <button
            type="button"
            disabled={!scheduleValid || saving}
            onClick={() =>
              action(
                `/api/operator/requests/${params.id}/schedule`,
                schedule,
                "Pickup schedule saved."
              )
            }
            className="mt-5 rounded-xl bg-green-800 px-5 py-3 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Pickup Schedule"}
          </button>
        </section>
      )}

      {request.status === "SCHEDULED" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-xl font-semibold text-slate-950">
            Record Waste Collection
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Enter the actual weight for every category. The backend calculates
            the final fee using the saved prices.
          </p>
          <div className="mt-5 space-y-4">
            {collection.categories.map((item) => {
              const category = request.categories.find(
                (current) => current.categoryId === item.categoryId
              );
              return (
                <label
                  key={item.categoryId}
                  className="block rounded-xl border border-slate-200 p-4 text-sm font-medium text-slate-900"
                >
                  {category?.categoryName || "Waste category"}
                  <span className="ml-2 font-normal text-slate-500">
                    Estimated {category?.estimatedWeight} kg
                  </span>
                  <span className="mt-3 block font-normal">
                    Actual collected weight (kg)
                  </span>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-3"
                    value={item.actualWeight}
                    onChange={(event) =>
                      setCollection((current) => ({
                        ...current,
                        categories: current.categories.map((currentItem) =>
                          currentItem.categoryId === item.categoryId
                            ? {
                                ...currentItem,
                                actualWeight: event.target.value,
                              }
                            : currentItem
                        ),
                      }))
                    }
                  />
                </label>
              );
            })}

            <label className="block text-sm font-medium text-slate-800">
              Collection proof image <span className="font-normal">(optional)</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={saving}
                className="mt-1.5 w-full rounded-xl border border-slate-200 p-3"
                onChange={(event) =>
                  setProofFile(event.target.files?.[0] || null)
                }
              />
              {(collection.collectionProofImage || proofFile) && (
                <span className="mt-1 block text-xs text-green-800">
                  {proofFile
                    ? `Selected: ${proofFile.name}`
                    : "A proof image is already saved."}
                </span>
              )}
            </label>
            <label className="block text-sm font-medium text-slate-800">
              Collection notes <span className="font-normal">(optional)</span>
              <textarea
                rows={3}
                className="mt-1.5 w-full rounded-xl border border-slate-200 p-3"
                placeholder="Add any useful notes about the pickup."
                value={collection.collectionNotes}
                onChange={(event) =>
                  setCollection((current) => ({
                    ...current,
                    collectionNotes: event.target.value,
                  }))
                }
              />
            </label>
          </div>
          <button
            type="button"
            disabled={!collectionValid || saving}
            onClick={submitCollection}
            className="mt-5 rounded-xl bg-green-800 px-5 py-3 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploadingProof
              ? "Uploading proof..."
              : saving
                ? "Saving collection..."
                : "Save Collection Details"}
          </button>
        </section>
      )}

      {request.status === "COLLECTED" && (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm sm:p-6">
          <h2 className="text-xl font-semibold text-emerald-950">
            Collection Recorded
          </h2>
          <p className="mt-2 text-sm text-emerald-900">
            Collected on {formatDate(request.collectedAt)}. Confirm the
            calculated final fee to make it available for customer payment.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-emerald-950">
            {request.categories.map((category) => (
              <li
                key={category.categoryId}
                className="flex flex-wrap justify-between gap-2"
              >
                <span>
                  {category.categoryName}: {category.actualWeight} kg × ৳
                  {category.unitPrice}/kg
                </span>
                <span className="font-medium">
                  ৳
                  {(
                    Number(category.actualWeight) * Number(category.unitPrice)
                  ).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-3xl font-bold text-emerald-950">
            ৳{Number(request.finalFee).toFixed(2)}
          </p>
          {request.collectionNotes && (
            <p className="mt-3 text-sm text-emerald-900">
              Collection notes: {request.collectionNotes}
            </p>
          )}
          {request.collectionProofImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={request.collectionProofImage}
              alt="Collection proof"
              className="mt-4 max-h-72 rounded-xl border border-emerald-200 object-contain"
            />
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() =>
              action(
                `/api/operator/requests/${params.id}/finalize`,
                undefined,
                "Final fee confirmed. The request is now awaiting payment."
              )
            }
            className="mt-5 rounded-xl bg-green-800 px-5 py-3 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Confirming..." : "Confirm Final Fee"}
          </button>
        </section>
      )}

      {request.status === "AWAITING_PAYMENT" && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="font-semibold text-amber-950">Awaiting Customer Payment</h2>
          <p className="mt-2 text-sm text-amber-900">
            The customer can now pay the final collection fee of{" "}
            <strong>৳{Number(request.finalFee).toFixed(2)}</strong>. Recycling
            becomes available after payment.
          </p>
        </section>
      )}

      {request.status === "PAID" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-xl font-semibold text-slate-950">
            Sort and Record Recycling
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            For each category, split its actual collected weight between
            recyclable and non-recyclable material.
          </p>
          {centerLoading ? (
            <p className="mt-4 text-sm text-slate-600">
              Loading active recycling centers...
            </p>
          ) : centerError ? (
            <p role="alert" className="mt-4 text-sm text-red-700">
              Recycling centers could not be loaded. You can still record the
              weight split and leave the center unselected.
            </p>
          ) : centers.length === 0 ? (
            <p className="mt-4 text-sm text-amber-800">
              No active recycling centers are available; selecting a center is
              optional.
            </p>
          ) : null}

          <div className="mt-5 space-y-4">
            {recycling.map((item) => {
              const category = request.categories.find(
                (current) => current.categoryId === item.categoryId
              );
              return (
                <article
                  key={item.categoryId}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-slate-950">
                        {category?.categoryName || "Waste category"}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        Actual collected: {category?.actualWeight} kg
                      </p>
                    </div>
                    <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
                      {formatStatus(category?.processingStatus || "PENDING")}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-medium text-slate-800">
                      Recyclable weight (kg)
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 p-3"
                        value={item.recyclableWeight}
                        onChange={(event) =>
                          setRecycling((current) =>
                            current.map((currentItem) =>
                              currentItem.categoryId === item.categoryId
                                ? {
                                    ...currentItem,
                                    recyclableWeight: event.target.value,
                                  }
                                : currentItem
                            )
                          )
                        }
                      />
                    </label>
                    <label className="text-sm font-medium text-slate-800">
                      Non-recyclable weight (kg)
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 p-3"
                        value={item.nonRecyclableWeight}
                        onChange={(event) =>
                          setRecycling((current) =>
                            current.map((currentItem) =>
                              currentItem.categoryId === item.categoryId
                                ? {
                                    ...currentItem,
                                    nonRecyclableWeight: event.target.value,
                                  }
                                : currentItem
                            )
                          )
                        }
                      />
                    </label>
                    <label className="text-sm font-medium text-slate-800">
                      Active recycling center <span className="font-normal">(optional)</span>
                      <select
                        className="mt-1.5 w-full rounded-xl border border-slate-200 p-3"
                        value={item.recyclingCenter}
                        onChange={(event) =>
                          setRecycling((current) =>
                            current.map((currentItem) =>
                              currentItem.categoryId === item.categoryId
                                ? {
                                    ...currentItem,
                                    recyclingCenter: event.target.value,
                                  }
                                : currentItem
                            )
                          )
                        }
                      >
                        <option value="">No center selected</option>
                        {item.recyclingCenter &&
                          !centers.some(
                            (center) => center.name === item.recyclingCenter
                          ) && (
                            <option value={item.recyclingCenter} disabled>
                              Inactive center: {item.recyclingCenter}
                            </option>
                          )}
                        {centers.map((center) => (
                          <option key={center.id} value={center.name}>
                            {center.name} · {center.city}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-sm font-medium text-slate-800">
                      Processing notes <span className="font-normal">(optional)</span>
                      <input
                        className="mt-1.5 w-full rounded-xl border border-slate-200 p-3"
                        placeholder="Describe how this category was processed."
                        value={item.processingNotes}
                        onChange={(event) =>
                          setRecycling((current) =>
                            current.map((currentItem) =>
                              currentItem.categoryId === item.categoryId
                                ? {
                                    ...currentItem,
                                    processingNotes: event.target.value,
                                  }
                                : currentItem
                            )
                          )
                        }
                      />
                    </label>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!recyclingValid || saving || centerLoading}
              onClick={() =>
                action(
                  `/api/operator/requests/${params.id}/recycling`,
                  { categories: recycling },
                  "Recycling information saved."
                )
              }
              className="rounded-xl bg-green-800 px-5 py-3 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Recycling Details"}
            </button>
            {allCategoriesProcessed ? (
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  action(
                    `/api/operator/requests/${params.id}/complete`,
                    undefined,
                    "Request marked as completed."
                  )
                }
                className="rounded-xl border border-green-800 px-5 py-3 font-semibold text-green-900 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Mark Request Completed
              </button>
            ) : (
              <p className="self-center text-sm text-slate-600">
                Save the recycling details for every category before completing
                this request.
              </p>
            )}
          </div>
        </section>
      )}

      {request.status === "COMPLETED" && (
        <section className="rounded-2xl border border-green-200 bg-green-50 p-5 text-green-900">
          <h2 className="font-semibold">Collection completed</h2>
          <p className="mt-1 text-sm">
            Recycling information has been saved for this request.
          </p>
        </section>
      )}
    </div>
  );
}
