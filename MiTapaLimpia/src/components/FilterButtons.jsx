export default function FilterButtons({ selectedFilter, onFilterSelect }) {
  const filters = [
    {
      id: "camiones",
      label: "Sitios de recolección",
      icon: "./img/site_button.png",
      color: "from-amber-500 to-orange-600",
      hoverColor: "hover:from-amber-600 hover:to-orange-700",
    },
    {
      id: "contenedores",
      label: "Contenedores",
      icon: "./img/container_button.png",
      color: "from-emerald-500 to-green-600",
      hoverColor: "hover:from-emerald-600 hover:to-green-700",
    },
    {
      id: "rutas",
      label: "Rutas de recoleccion",
      icon: "./img/truck_button.png",
      color: "from-amber-500 to-orange-600",
      hoverColor: "hover:from-amber-600 hover:to-orange-700",
    },
  ];

  return (
    <div className="flex items-center gap-2 bg-gray-100 rounded-full p-1 shadow-inner">
      {filters.map((filter) => {
        const isSelected = selectedFilter === filter.id;
        return (
          <button
            key={filter.id}
            onClick={() => onFilterSelect(filter.id)}
            aria-pressed={isSelected}
            className={`
              flex min-h-11 min-w-11 items-center gap-2 px-3 py-2.5 sm:px-4 sm:py-2 rounded-full transition-all duration-200
              ${
                isSelected
                  ? `bg-gradient-to-r ${filter.color} text-white shadow-md scale-105`
                  : `bg-transparent text-gray-700 hover:bg-white ${filter.hoverColor} hover:text-white hover:shadow-sm`
              }
            `}
            aria-label={filter.label}
          >
            <img
              src={filter.icon}
              alt={filter.label}
              className="w-6 h-6 object-contain"
            />
            <span className="font-medium text-sm hidden sm:inline">
              {filter.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
