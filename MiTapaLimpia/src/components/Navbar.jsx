const filterButton = [
  {
    url: "../img/truck_button.png",
    alt: "Camiones",
  },
  {
    url: "../img/container_button.png",
    alt: "Contenedores",
  },
];

export default function Navbar() {
  return (
    <>
      {filterButton.map((item, index) => (
        <img key={index} src={item.url} alt={item.alt} width="50px" />
      ))}
    </>
  );
}
