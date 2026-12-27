"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import { uploadImage } from "@/lib/upload";

const emptySelection = {
  categoryId: "",
  estimatedWeight: "",
  description: "",
  image: "",
};

export default function RequestPickupForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [selected, setSelected] = useState([]);
  const [uploadingImageIds, setUploadingImageIds] = useState({});
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState("");
  const [pickup, setPickup] = useState({
    pickupAddress: "",
    areaId: "",
    preferredPickupDate: "",
    preferredTimeSlot: "",
    instructions: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch("/api/categories", { auth: false }),
      apiFetch("/api/areas", { auth: false }),
    ])
      .then(([categoryResult, areaResult]) => {
        setCategories(categoryResult.categories || []);
        setAreas(areaResult.areas || []);
      })
      .catch((requestError) => {
        setOptionsError(requestError.message);
        toast.error(requestError.message);
      })
      .finally(() => setOptionsLoading(false));
  }, []);

  const toggleCategory = (categoryId) => {
    setSelected((current) =>
      current.some((item) => item.categoryId === categoryId)
        ? current.filter((item) => item.categoryId !== categoryId)
        : [...current, { ...emptySelection, categoryId }]
    );
  };

  const updateSelection = (categoryId, field, value) => {
    setSelected((current) =>
      current.map((item) =>
        item.categoryId === categoryId ? { ...item, [field]: value } : item
      )
    );
  };

  const handleImage = async (categoryId, file) => {
    if (!file) return;
    setUploadingImageIds((current) => ({ ...current, [categoryId]: true }));
    try {
      const url = await uploadImage(file);
      updateSelection(categoryId, "image", url);
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setUploadingImageIds((current) => ({
        ...current,
        [categoryId]: false,
      }));
    }
  };

  const estimatedFee = useMemo(
    () =>
      selected.reduce((sum, item) => {
        const category = categories.find(
          (current) => current.id === item.categoryId
        );
        return sum + Number(item.estimatedWeight || 0) * (category?.pricePerKg || 0);
      }, 0),
    [categories, selected]
  );
  const selectedArea = areas.find((area) => area.id === pickup.areaId);
  const invalidWeight = selected.some((item) => {
    const weight = Number(item.estimatedWeight);
    return !Number.isFinite(weight) || weight <= 0 || weight > 100000;
  });
  const uploadingImage = Object.values(uploadingImageIds).some(Boolean);
  const minPickupDate = new Date().toISOString().slice(0, 10);

  const submit = async () => {
    setLoading(true);
    try {
      const result = await apiFetch("/api/customer/requests", {
        method: "POST",
        body: {
          categories: selected.map((item) => ({
            categoryId: item.categoryId,
            estimatedWeight: Number(item.estimatedWeight),
            description: item.description,
            image: item.image,
          })),
          ...pickup,
        },
      });
      toast.success(
        result.request?.requestNumber
          ? `Request ${result.request.requestNumber} submitted successfully.`
          : "Pickup request submitted successfully."
      );
      router.push(`/dashboard/requests/${result.request._id}`);
      router.refresh();
    } catch (requestError) {
      toast.error(requestError.message);
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl rounded-xl border bg-white p-5 sm:p-8">
      <h1 className="text-3xl font-bold">Request Waste Pickup</h1>
      <p className="mt-2 text-sm text-muted-foreground">Step {step} of 5</p>
      <ol
        aria-label="Pickup request steps"
        className="mt-4 grid grid-cols-2 gap-2 text-center text-xs sm:grid-cols-5"
      >
        {["Categories", "Quantity", "Pickup", "Review", "Submit"].map(
          (label, index) => (
            <li
              key={label}
              aria-current={step === index + 1 ? "step" : undefined}
              className={`rounded-lg px-2 py-2 ${
                step === index + 1
                  ? "bg-green-700 font-semibold text-white"
                  : "bg-green-50 text-green-900"
              }`}
            >
              {index + 1}. {label}
            </li>
          )
        )}
      </ol>

      {step === 1 && (
        <section className="mt-6">
          <h2 className="text-xl font-semibold">Select Waste Categories</h2>
          {optionsLoading && (
            <p className="mt-4 text-sm text-muted-foreground">
              Loading available categories and service areas...
            </p>
          )}
          {optionsError && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
              {optionsError}
            </p>
          )}
          {!optionsLoading && !optionsError && categories.length === 0 && (
            <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              No active waste categories are available right now. Please check
              back later.
            </p>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {categories.map((category) => (
              <label
                key={category.id}
                className="cursor-pointer rounded-xl border p-4 transition hover:border-green-700"
              >
                <input
                  type="checkbox"
                  checked={selected.some((item) => item.categoryId === category.id)}
                  onChange={() => toggleCategory(category.id)}
                />
                <span className="ml-2 font-medium">{category.name}</span>
                <span className="block text-sm text-muted-foreground">
                  ৳{Number(category.pricePerKg || 0).toFixed(2)} per kg
                </span>
                {category.description && (
                  <span className="mt-2 block text-sm text-muted-foreground">
                    {category.description}
                  </span>
                )}
              </label>
            ))}
          </div>
          <button
            type="button"
            disabled={
              selected.length === 0 ||
              optionsLoading ||
              Boolean(optionsError) ||
              categories.length === 0
            }
            onClick={() => setStep(2)}
            className="mt-6 rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
          >
            Continue
          </button>
        </section>
      )}

      {step === 2 && (
        <section className="mt-6">
          <h2 className="text-xl font-semibold">Estimated Waste Quantity</h2>
          <div className="mt-4 space-y-4">
            {selected.map((item) => {
              const category = categories.find(
                (current) => current.id === item.categoryId
              );
              return (
                <div key={item.categoryId} className="rounded border p-4">
                  <h3 className="font-medium">{category?.name}</h3>
                  <label className="mt-3 block">
                    Estimated weight (kg)
                    <input
                      type="number"
                      min="0.1"
                      max="100000"
                      step="0.1"
                      required
                      className="mt-1 w-full rounded border p-2"
                      value={item.estimatedWeight}
                      onChange={(event) =>
                        updateSelection(
                          item.categoryId,
                          "estimatedWeight",
                          event.target.value
                        )
                      }
                    />
                  </label>
                  <label className="mt-3 block">
                    Description (optional)
                    <input
                      className="mt-1 w-full rounded border p-2"
                      maxLength={500}
                      value={item.description}
                      onChange={(event) =>
                        updateSelection(
                          item.categoryId,
                          "description",
                          event.target.value
                        )
                      }
                    />
                  </label>
                  <label className="mt-3 block">
                    Waste image (optional)
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      disabled={Boolean(uploadingImageIds[item.categoryId])}
                      className="mt-1 w-full rounded border p-2"
                      onChange={(event) =>
                        handleImage(item.categoryId, event.target.files?.[0])
                      }
                    />
                    {uploadingImageIds[item.categoryId] && (
                      <span role="status" className="mt-1 block text-xs text-green-800">
                        Uploading image...
                      </span>
                    )}
                    {item.image && (
                      <span className="mt-1 block text-xs text-green-800">
                        Image uploaded.
                      </span>
                    )}
                  </label>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={() => setStep(1)} className="rounded border px-4 py-2">
              Back
            </button>
            <button
              type="button"
              disabled={invalidWeight || uploadingImage}
              onClick={() => setStep(3)}
              className="rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
            >
              Continue
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="mt-6">
          <h2 className="text-xl font-semibold">Pickup Information</h2>
          <div className="mt-4 space-y-4">
            <label className="block">
              Pickup address
              <input
                required
                minLength={5}
                maxLength={300}
                className="mt-1 w-full rounded border p-2"
                value={pickup.pickupAddress}
                onChange={(event) =>
                  setPickup((current) => ({
                    ...current,
                    pickupAddress: event.target.value,
                  }))
                }
              />
            </label>
            <label className="block">
              Service area
              {!optionsLoading && areas.length === 0 && (
                <span className="mt-1 block text-sm text-amber-800">
                  No active service areas are available. Please try again later.
                </span>
              )}
              <select
                required
                className="mt-1 w-full rounded border p-2"
                value={pickup.areaId}
                onChange={(event) =>
                  setPickup((current) => ({
                    ...current,
                    areaId: event.target.value,
                  }))
                }
              >
                <option value="">Select area</option>
                {areas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name}, {area.city}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              Preferred date
              <input
                type="date"
                min={minPickupDate}
                required
                className="mt-1 w-full rounded border p-2"
                value={pickup.preferredPickupDate}
                onChange={(event) =>
                  setPickup((current) => ({
                    ...current,
                    preferredPickupDate: event.target.value,
                  }))
                }
              />
            </label>
            <label className="block">
              Preferred time slot
              <input
                required
                maxLength={100}
                className="mt-1 w-full rounded border p-2"
                placeholder="e.g. 9:00 AM - 12:00 PM"
                value={pickup.preferredTimeSlot}
                onChange={(event) =>
                  setPickup((current) => ({
                    ...current,
                    preferredTimeSlot: event.target.value,
                  }))
                }
              />
            </label>
            <label className="block">
              Additional instructions
              <textarea
                maxLength={1000}
                className="mt-1 w-full rounded border p-2"
                value={pickup.instructions}
                onChange={(event) =>
                  setPickup((current) => ({
                    ...current,
                    instructions: event.target.value,
                  }))
                }
              />
            </label>
          </div>
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={() => setStep(2)} className="rounded border px-4 py-2">
              Back
            </button>
            <button
              type="button"
              disabled={
                pickup.pickupAddress.trim().length < 5 ||
                pickup.pickupAddress.trim().length > 300 ||
                !pickup.areaId ||
                !selectedArea ||
                !pickup.preferredPickupDate ||
                pickup.preferredPickupDate < minPickupDate ||
                !pickup.preferredTimeSlot.trim() ||
                pickup.preferredTimeSlot.trim().length > 100 ||
                pickup.instructions.trim().length > 1000
              }
              onClick={() => setStep(4)}
              className="rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
            >
              Review
            </button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="mt-6">
          <h2 className="text-xl font-semibold">Review Request</h2>
          <div className="mt-4 space-y-3">
            {selected.map((item) => {
              const category = categories.find(
                (current) => current.id === item.categoryId
              );
              return (
                <div
                  key={item.categoryId}
                  className="flex flex-wrap justify-between gap-2 rounded-xl border p-4"
                >
                  <div>
                    <p className="font-semibold">{category?.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.estimatedWeight} kg × ৳
                      {Number(category?.pricePerKg || 0).toFixed(2)} per kg
                    </p>
                  </div>
                  <p className="font-semibold">
                    ৳
                    {(
                      Number(item.estimatedWeight) *
                      Number(category?.pricePerKg || 0)
                    ).toFixed(2)}
                  </p>
                </div>
              );
            })}
            <p className="text-lg font-semibold">
              Estimated collection fee: ৳{estimatedFee.toFixed(2)}
            </p>
            <div className="rounded-xl bg-green-50 p-4">
              <h3 className="font-semibold">Pickup details</h3>
              <p className="mt-2">{pickup.pickupAddress}</p>
              <p className="text-sm text-muted-foreground">
                {selectedArea
                  ? `${selectedArea.name}, ${selectedArea.city}`
                  : "Service area"}
              </p>
              <p className="mt-1">
                {new Date(
                  `${pickup.preferredPickupDate}T00:00:00`
                ).toLocaleDateString()}{" "}
                · {pickup.preferredTimeSlot}
              </p>
              {pickup.instructions.trim() && (
                <p className="mt-2 text-sm">
                  Instructions: {pickup.instructions}
                </p>
              )}
            </div>
          </div>
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={() => setStep(3)} className="rounded border px-4 py-2">
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(5)}
              className="rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
            >
              Continue to Submit
            </button>
          </div>
        </section>
      )}

      {step === 5 && (
        <section className="mt-6">
          <h2 className="text-xl font-semibold">Confirm and Submit</h2>
          <div className="mt-4 rounded-xl border border-green-950/10 bg-green-50 p-5">
            <p className="font-semibold">
              Your estimated collection fee is ৳{estimatedFee.toFixed(2)}.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              This request will be sent to the Admin for review. The final fee
              may change based on the actual collected weight. You cannot
              approve the request or assign an Operator yourself.
            </p>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Pickup location</dt>
                <dd className="mt-1 font-medium">
                  {pickup.pickupAddress}
                  {selectedArea
                    ? `, ${selectedArea.name}, ${selectedArea.city}`
                    : ""}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Preferred pickup</dt>
                <dd className="mt-1 font-medium">
                  {new Date(
                    `${pickup.preferredPickupDate}T00:00:00`
                  ).toLocaleDateString()}{" "}
                  · {pickup.preferredTimeSlot}
                </dd>
              </div>
            </dl>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setStep(4)}
              className="rounded border px-4 py-2"
            >
              Back to Review
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={submit}
              className="rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
