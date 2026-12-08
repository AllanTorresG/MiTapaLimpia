import { useState } from "react";
import { useNotification } from "../context/notificationStore";
import {
  reportContainerDamage,
  reportContainerView,
  verifyContainer,
} from "../services/containerService";

const svgProps = {
  fill: "none",
  stroke: "currentColor",
  viewBox: "0 0 24 24",
  "aria-hidden": "true",
};

function TrashIcon({ className }) {
  return (
    <svg className={className} {...svgProps} strokeWidth={1.8}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2m2 0l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6m5 5v6m4-6v6"
      />
    </svg>
  );
}

function TruckIcon({ className }) {
  return (
    <svg className={className} {...svgProps} strokeWidth={1.8}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0"
      />
    </svg>
  );
}

function CheckIcon({ className }) {
  return (
    <svg className={className} {...svgProps} strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function AlertIcon({ className }) {
  return (
    <svg className={className} {...svgProps} strokeWidth={2}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
      />
    </svg>
  );
}

function PinIcon({ className }) {
  return (
    <svg className={className} {...svgProps} strokeWidth={1.8}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}

function EyeOffIcon({ className }) {
  return (
    <svg className={className} {...svgProps} strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10.584 10.587a2 2 0 002.828 2.83"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.363 5.365A9.466 9.466 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411M6.61 6.61A13.526 13.526 0 002 12c1.274 4.057 5.065 7 9.543 7a9.74 9.74 0 004.386-1.053"
      />
    </svg>
  );
}

function ShieldCheckIcon({ className }) {
  return (
    <svg className={className} {...svgProps} strokeWidth={1.8}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
      />
    </svg>
  );
}

export default function ContainerPopup({ container }) {
  const isContainer = container.deposit_T === "C";
  const typeLabel = isContainer ? "Contenedor" : "Sitio de recolección";
  const { notify } = useNotification();

  const deviceId = localStorage.getItem("device_id");
  if (!deviceId) {
    const newDeviceId = crypto.randomUUID();
    localStorage.setItem("device_id", newDeviceId);
  }

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handdleVerification = async (e) => {
    e.preventDefault();

    setIsSubmitting(true);

    try {
      const dataToSend = {
        container_id: container.id,
        device_id: deviceId,
      };

      await verifyContainer(dataToSend);

      notify(
        "success",
        "Has verificado este contenedor exitosamente, puede necesitar verificaciones de otros usuarios para actualizar su estado.",
      );
    } catch (error) {
      notify("error", error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handdleDamage = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const dataToSend = {
        container_id: container.id,
        device_id: deviceId,
      };

      await reportContainerDamage(dataToSend);

      notify("success", "Muchas gracias por tu reporte");
    } catch (error) {
      notify("error", error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handdleView = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const dataToSend = {
        container_id: container.id,
        device_id: deviceId,
      };

      await reportContainerView(dataToSend);

      notify(
        "info",
        "Lamentamos lo sucedido, verificaremos nuevamente la ubicación",
      );
    } catch (error) {
      notify("error", error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-[260px] font-sans text-left">
      <div className="p-4">
        <div className="flex items-start gap-2.5 pr-9">
          <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
            {isContainer ? (
              <TrashIcon className="h-[18px] w-[18px]" />
            ) : (
              <TruckIcon className="h-[18px] w-[18px]" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-gray-800">
              {container.title || "Sin título"}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-gray-500">
                {typeLabel}
              </span>
              {container.is_verified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  <CheckIcon className="h-3 w-3" />
                  Verificado
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                  <AlertIcon className="h-3 w-3" />
                  Sin verificar
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-start gap-1.5 text-xs leading-snug text-gray-600">
          <PinIcon className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
          <p className="m-0 line-clamp-2">
            {container.description || "Sin dirección"}
          </p>
        </div>

        <div className="mt-3 space-y-1.5 border-t border-gray-100 pt-3">
          <button
            type="button"
            onClick={handdleView}
            disabled={isSubmitting}
            className="flex min-h-11 w-full items-center gap-2 rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-left text-xs font-medium text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-1 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <EyeOffIcon className="h-4 w-4 flex-shrink-0 text-gray-400" />
            No veo el contenedor
          </button>
          <button
            type="button"
            onClick={handdleDamage}
            disabled={isSubmitting}
            className="flex min-h-11 w-full items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/60 px-2.5 py-2 text-left text-xs font-medium text-amber-800 transition-colors hover:bg-amber-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-1 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <AlertIcon className="h-4 w-4 flex-shrink-0 text-amber-500" />
            El contenedor está dañado
          </button>
          {!container.is_verified && (
            <button
              type="button"
              onClick={handdleVerification}
              disabled={isSubmitting}
              className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:from-emerald-600 hover:to-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-1 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShieldCheckIcon className="h-4 w-4 flex-shrink-0" />
              Verificar este contenedor
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
