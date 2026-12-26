"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { uploadImage } from "@/lib/upload";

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
  const [attempt, setAttempt] = useState(0);
  const [proofFile, setProofFile] = useState(null);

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
        if (!cancelled) setCenters(result.centers || []);
      })
      .catch((error) => {
        if (!cancelled) {
          setState((current) => ({ ...current, error: error.message }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const action = async (path, body) => {
    try {
      await apiFetch(path, { method: "PATCH", body });
      setAttempt((value) => value + 1);
    } catch (error) {
      setState((current) => ({ ...current, error: error.message }));
    }
  };

  const submitCollection = async () => {
    try {
      let proofImage = collection.collectionProofImage;
      if (proofFile) {
        proofImage = await uploadImage(proofFile);
      }
      await action(`/api/operator/requests/${params.id}/collect`, {
        ...collection,
        collectionProofImage: proofImage,
      });
      setProofFile(null);
    } catch (error) {
      setState((current) => ({ ...current, error: error.message }));
    }
  };

  if (state.loading) return <p>Loading request...</p>;
  if (state.error) return <p className="text-red-600">{state.error}</p>;

  const request = state.request;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{request.requestNumber}</h1>
        <p className="text-muted-foreground">
          {request.status} · Customer: {request.customer?.name}
        </p>
      </div>

      <section className="rounded-xl border bg-white p-5">
        <h2 className="text-xl font-semibold">Request Information</h2>
        <p className="mt-3">{request.pickupAddress}</p>
        <p>Preferred: {new Date(request.preferredPickupDate).toLocaleDateString()} · {request.preferredTimeSlot}</p>
        {request.instructions && <p>Instructions: {request.instructions}</p>}
      </section>

      {request.status === "APPROVED" && (
        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Confirm Pickup Schedule</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <input
              type="date"
              className="rounded border p-2"
              value={schedule.scheduledPickupDate}
              onChange={(event) =>
                setSchedule((current) => ({
                  ...current,
                  scheduledPickupDate: event.target.value,
                }))
              }
            />
            <input
              className="rounded border p-2"
              placeholder="Time slot"
              value={schedule.scheduledTimeSlot}
              onChange={(event) =>
                setSchedule((current) => ({
                  ...current,
                  scheduledTimeSlot: event.target.value,
                }))
              }
            />
          </div>
          <button
            type="button"
            onClick={() =>
              action(`/api/operator/requests/${params.id}/schedule`, schedule)
            }
            className="mt-4 rounded bg-primary px-4 py-2 text-primary-foreground"
          >
            Save Schedule
          </button>
        </section>
      )}

      {request.status === "SCHEDULED" && (
        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Record Actual Collection</h2>
          <div className="mt-4 space-y-3">
            {collection.categories.map((item, index) => {
              const category = request.categories[index];
              return (
                <label key={item.categoryId} className="block">
                  {category.categoryName} actual weight (kg)
                  <input
                    type="number"
                    className="mt-1 w-full rounded border p-2"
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
            <label className="block">
              Collection proof image (optional)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="mt-1 w-full rounded border p-2"
                onChange={(event) =>
                  setProofFile(event.target.files?.[0] || null)
                }
              />
              {collection.collectionProofImage && !proofFile && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Current proof image is saved.
                </p>
              )}
            </label>
            <textarea
              className="w-full rounded border p-2"
              placeholder="Collection notes"
              value={collection.collectionNotes}
              onChange={(event) =>
                setCollection((current) => ({
                  ...current,
                  collectionNotes: event.target.value,
                }))
              }
            />
          </div>
          <button
            type="button"
            onClick={submitCollection}
            className="mt-4 rounded bg-primary px-4 py-2 text-primary-foreground"
          >
            Save Collection
          </button>
        </section>
      )}

      {request.status === "COLLECTED" && (
        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Confirm Final Fee</h2>
          <p className="mt-2">Calculated final fee: ৳{request.finalFee}</p>
          <button
            type="button"
            onClick={() =>
              action(`/api/operator/requests/${params.id}/finalize`)
            }
            className="mt-4 rounded bg-primary px-4 py-2 text-primary-foreground"
          >
            Confirm and Await Payment
          </button>
        </section>
      )}

      {request.status === "PAID" && (
        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Record Recycling</h2>
          <div className="mt-4 space-y-4">
            {recycling.map((item, index) => {
              const category = request.categories[index];
              return (
                <div key={item.categoryId} className="rounded border p-4">
                  <h3 className="font-medium">{category.categoryName}</h3>
                  <p className="text-sm text-muted-foreground">
                    Actual weight: {category.actualWeight} kg
                  </p>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    <input
                      type="number"
                      className="rounded border p-2"
                      placeholder="Recyclable weight"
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
                    <input
                      type="number"
                      className="rounded border p-2"
                      placeholder="Non-recyclable weight"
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
                    <select
                      className="rounded border p-2"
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
                      <option value="">Select recycling center</option>
                      {centers.map((center) => (
                        <option key={center.id} value={center.name}>
                          {center.name} · {center.city}
                        </option>
                      ))}
                    </select>
                    <input
                      className="rounded border p-2"
                      placeholder="Processing notes"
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
                  </div>
                </div>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() =>
              action(`/api/operator/requests/${params.id}/recycling`, {
                categories: recycling,
              })
            }
            className="mt-4 rounded bg-primary px-4 py-2 text-primary-foreground"
          >
            Save Recycling
          </button>
          <button
            type="button"
            onClick={() =>
              action(`/api/operator/requests/${params.id}/complete`)
            }
            className="mt-4 ml-3 rounded border px-4 py-2"
          >
            Mark Completed
          </button>
        </section>
      )}

      {request.status === "COMPLETED" && (
        <p className="rounded border border-green-300 bg-green-50 p-4 text-green-800">
          This collection has been completed.
        </p>
      )}
    </div>
  );
}
