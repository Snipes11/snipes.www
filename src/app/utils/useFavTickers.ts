import { useState, useEffect } from "react";

export const useFavTickers = () => {
  const [favTickers, setFavTickers] = useState<Ticker[]>([]);

  useEffect(() => {
    const storedFavs = localStorage.getItem("favTickers");
    if (storedFavs) {
      setFavTickers(JSON.parse(storedFavs));
    }
  }, []);

  const toggleFav = (ticker: Ticker) => {
    setFavTickers((prevFavs) => {
      const isAlreadyFav = prevFavs.some((fav) => fav.id === ticker.id);
      const updatedFavs = isAlreadyFav
        ? prevFavs.filter((fav) => fav.id !== ticker.id)
        : [...prevFavs, ticker];

      localStorage.setItem("favTickers", JSON.stringify(updatedFavs));
      return updatedFavs;
    });
  };

  const isFavorite = (ticker: Ticker) => {
    return favTickers.some((fav) => fav.id === ticker.id);
  };

  return { favTickers, toggleFav, isFavorite };
};
