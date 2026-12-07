import LoadingOverlay from "./LoadingOverlay";

function getContainerIcon(depositType) {
  return depositType === "C" ? "🗑️" : "🚛";
}

function ContainerRow({ container, onClick, compact = false }) {
  const verifiedBadge = container.is_verified ? (
    <span title="Verificado" className="text-green-600">
      ✓
    </span>
  ) : (
    <span title="No verificado" className="text-amber-500">
      ⚠
    </span>
  );

  const hasDistance = typeof container.distance_km === "number";
  const distance = hasDistance
    ? container.distance_km < 1
      ? `~${(container.distance_km * 1000).toFixed(compact ? 2 : 0)}mts`
      : `~${container.distance_km.toFixed(2)}km`
    : null;

  if (compact) {
    return (
      <button
        onClick={() => onClick?.(container)}
        className="w-[260px] sm:w-[290px] h-[76px] flex-shrink-0 snap-start text-left p-1.5 rounded-lg border border-gray-200 hover:border-emerald-400 hover:bg-emerald-50 transition-all duration-200 active:scale-[0.98] overflow-hidden"
      >
        <div className="flex items-center gap-1.5 h-full">
          <span className="text-base flex-shrink-0">
            {getContainerIcon(container.deposit_T)}
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <h3 className="font-medium text-gray-800 text-xs leading-tight truncate">
                {container.title || "Sin título"}
              </h3>
              <span className="text-[11px] flex-shrink-0">{verifiedBadge}</span>
            </div>
            <p className="text-[11px] text-gray-600 leading-tight line-clamp-1">
              {container.description || "Sin dirección"}
            </p>
            <div className="flex items-center justify-between mt-0.5">
              <span className="text-[11px] text-gray-500">
                {container.is_active ? "Activo" : "Inactivo"}
              </span>
              {hasDistance && (
                <span className="text-[11px] text-emerald-600 font-medium">
                  {distance}
                </span>
              )}
            </div>
          </div>
        </div>
      </button>
    );
  }

  return (
    <button
      onClick={() => onClick?.(container)}
      className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-emerald-400 hover:bg-emerald-50 transition-all duration-200 hover:shadow-sm"
    >
      <div className="flex items-start gap-2">
        <span className="text-lg flex-shrink-0">
          {getContainerIcon(container.deposit_T)}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-1 mb-1">
            <h3 className="font-medium text-gray-800 text-sm truncate">
              {container.title || "Sin título"}
            </h3>
            <span className="text-xs flex-shrink-0">{verifiedBadge}</span>
          </div>
          <p className="text-xs text-gray-600 mb-1 line-clamp-2">
            {container.description || "Sin dirección"}
          </p>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">
              {container.is_active ? "Activo" : "Inactivo"}
            </span>
            {hasDistance && (
              <span className="text-xs text-emerald-600 font-medium">
                {distance}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}

function ChevronIcon({ expanded }) {
  return (
    <svg
      className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${
        expanded ? "rotate-180" : ""
      }`}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 9l-7 7-7-7"
      />
    </svg>
  );
}

function ContainerList({ nearby, extras, onContainerClick }) {
  return (
    <div className="space-y-2">
      {nearby.map((container, index) => (
        <ContainerRow
          key={container.id || `nearby-${index}`}
          container={container}
          onClick={onContainerClick}
        />
      ))}

      {extras.length > 0 && (
        <div className="flex items-center gap-2 pt-1">
          <span className="text-[10px] font-medium uppercase tracking-wide text-gray-400">
            Más contenedores · sin distancia
          </span>
          <span className="h-px flex-1 bg-gray-200" />
        </div>
      )}

      {extras.map((container, index) => (
        <ContainerRow
          key={container.id || `extra-${index}`}
          container={container}
          onClick={onContainerClick}
        />
      ))}
    </div>
  );
}

function LoadMoreFooter({ shown, total, hasMore, onLoadMore, onShowAll }) {
  return (
    <div className="shrink-0 flex items-center justify-between gap-2 border-t border-gray-200 bg-white px-2 py-1.5">
      <span className="text-[11px] text-gray-500">
        Mostrando {shown} de {total}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onLoadMore}
          disabled={!hasMore}
          className="min-h-11 px-3 py-2 text-xs font-medium rounded-md border border-emerald-300 text-emerald-700 hover:bg-emerald-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Cargar más
        </button>
        <button
          type="button"
          onClick={onShowAll}
          disabled={!hasMore}
          className="min-h-11 px-3 py-2 text-xs font-medium rounded-md bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Ver todos
        </button>
      </div>
    </div>
  );
}

export default function NearbyContainers({
  containers = [],
  onContainerClick,
  variant = "sidepanel",
  loading = false,
  expanded = false,
  onToggleExpand,
  extraContainers = [],
  extraCount = 0,
  onLoadMore,
  onShowAll,
}) {
  const handleClick = (container) => {
    if (onContainerClick) {
      onContainerClick(container);
    }
  };

  const nearbyList = containers.slice(0, 10);
  const extraList = extraContainers.slice(0, extraCount);
  const fullList = [...nearbyList, ...extraList];
  const totalCount = nearbyList.length + extraContainers.length;
  const hasExtras = extraContainers.length > 0;
  const hasMore = extraList.length < extraContainers.length;

  if (variant === "carousel") {
    const hasAny = fullList.length > 0;

    return (
      <div
        className={`relative w-full bg-white rounded-xl shadow-lg border border-emerald-200 overflow-hidden ${
          expanded ? "h-full flex flex-col" : ""
        }`}
      >
        {hasAny ? (
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={expanded}
            aria-controls="nearby-containers-list"
            className="flex min-h-11 w-full items-center justify-between bg-gradient-to-r from-emerald-500 to-green-600 px-2.5 py-2 text-left transition-colors hover:from-emerald-600 hover:to-green-700"
          >
            <h2 className="text-white font-semibold text-xs">
              Contenedores Cercanos
            </h2>
            <span className="flex items-center gap-1.5 text-white/90 text-[11px]">
              {expanded ? fullList.length : nearbyList.length} elemento(s)
              <ChevronIcon expanded={expanded} />
            </span>
          </button>
        ) : (
          <div className="bg-gradient-to-r from-emerald-500 to-green-600 px-2.5 py-1.5">
            <h2 className="text-white font-semibold text-xs">
              Contenedores Cercanos
            </h2>
          </div>
        )}

        {!hasAny ? (
          <div className="px-2 py-1.5 text-center">
            <p className="text-gray-500 text-xs">
              No hay contenedores disponibles
            </p>
          </div>
        ) : expanded ? (
          <>
            <div
              id="nearby-containers-list"
              className="flex-1 min-h-0 overflow-y-auto p-2"
            >
              <ContainerList
                nearby={nearbyList}
                extras={extraList}
                onContainerClick={handleClick}
              />
            </div>
            {hasExtras && (
              <LoadMoreFooter
                shown={fullList.length}
                total={totalCount}
                hasMore={hasMore}
                onLoadMore={onLoadMore}
                onShowAll={onShowAll}
              />
            )}
          </>
        ) : nearbyList.length === 0 ? (
          <div className="px-2 py-1.5 text-center">
            <p className="text-gray-500 text-xs">
              Toca para ver todos los contenedores
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto overflow-y-hidden">
            <div className="flex gap-1.5 p-1.5 snap-x snap-mandatory">
              {nearbyList.map((container, index) => (
                <ContainerRow
                  key={container.id || index}
                  container={container}
                  onClick={handleClick}
                  compact
                />
              ))}
            </div>
          </div>
        )}
        <LoadingOverlay
          show={loading}
          message="Cargando contenedores cercanos…"
        />
      </div>
    );
  }

  if (fullList.length === 0) {
    return (
      <div className="relative h-full bg-white rounded-xl shadow-lg border border-emerald-200 overflow-hidden flex flex-col">
        <div className="bg-gradient-to-r from-emerald-500 to-green-600 px-4 py-3">
          <h2 className="text-white font-semibold text-base">
            Contenedores Cercanos
          </h2>
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <p className="text-gray-500 text-sm text-center">
            No hay contenedores disponibles
          </p>
        </div>
        <LoadingOverlay
          show={loading}
          message="Cargando contenedores cercanos…"
        />
      </div>
    );
  }

  return (
    <div className="relative h-full bg-white rounded-xl shadow-lg border border-emerald-200 overflow-hidden flex flex-col">
      <div className="bg-gradient-to-r from-emerald-500 to-green-600 px-4 py-3">
        <h2 className="text-white font-semibold text-base">
          Contenedores Cercanos
        </h2>
        <p className="text-white/90 text-xs mt-0.5">
          Mostrando {fullList.length} elemento(s)
        </p>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="p-2">
          <ContainerList
            nearby={nearbyList}
            extras={extraList}
            onContainerClick={handleClick}
          />
        </div>
      </div>
      {hasExtras && (
        <LoadMoreFooter
          shown={fullList.length}
          total={totalCount}
          hasMore={hasMore}
          onLoadMore={onLoadMore}
          onShowAll={onShowAll}
        />
      )}
      <LoadingOverlay
        show={loading}
        message="Cargando contenedores cercanos…"
      />
    </div>
  );
}
