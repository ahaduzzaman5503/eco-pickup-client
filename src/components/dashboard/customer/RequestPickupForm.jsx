"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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
  const [pickup, setPickup] = useState({
    pickupAddress: "",
    areaId: "",
    preferredPickupDate: "",
    preferredTimeSlot: "",
    instructions: "",
  });
  const [error, setError] = useState("");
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
      .catch((requestError) => setError(requestError.message));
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
    try {
      const url = await uploadImage(file);
      updateSelection(categoryId, "image", url);
    } catch (requestError) {
      setError(requestError.message);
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

  const submit = async () => {
    setLoading(true);
    setError("");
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
      router.push(`/dashboard/requests/${result.request._id}`);
      router.refresh();
    } catch (requestError) {
      setError(requestError.message);
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl rounded-xl border bg-white p-5 sm:p-8">
      <h1 className="text-3xl font-bold">Request Waste Pickup</h1>
      <p className="mt-2 text-sm text-muted-foreground">Step {step} of 4</p>

      {error && <p className="mt-4 text-red-600">{error}</p>}

      {step === 1 && (
        <section className="mt-6">
          <h2 className="text-xl font-semibold">Select Waste Categories</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {categories.map((category) => (
              <label key={category.id} className="rounded border p-4">
                <input
                  type="checkbox"
                  checked={selected.some((item) => item.categoryId === category.id)}
                  onChange={() => toggleCategory(category.id)}
                />
                <span className="ml-2 font-medium">{category.name}</span>
                <span className="block text-sm text-muted-foreground">
                  ৳{category.pricePerKg} per kg
                </span>
              </label>
            ))}
          </div>
          <button
            type="button"
            disabled={selected.length === 0}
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
                      step="0.1"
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
                      className="mt-1 w-full rounded border p-2"
                      onChange={(event) =>
                        handleImage(item.categoryId, event.target.files?.[0])
                      }
                    />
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
              disabled={selected.some((item) => !item.estimatedWeight)}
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
              <select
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
                !pickup.pickupAddress ||
                !pickup.areaId ||
                !pickup.preferredPickupDate ||
                !pickup.preferredTimeSlot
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
                <div key={item.categoryId} className="rounded border p-3">
                  {category?.name}: {item.estimatedWeight} kg × ৳
                  {category?.pricePerKg}
                </div>
              );
            })}
            <p className="text-lg font-semibold">Estimated fee: ৳{estimatedFee}</p>
            <p>{pickup.pickupAddress}</p>
            <p>
              {pickup.preferredPickupDate} · {pickup.preferredTimeSlot}
            </p>
          </div>
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={() => setStep(3)} className="rounded border px-4 py-2">
              Back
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
