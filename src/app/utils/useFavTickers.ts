import { useState, useEffect } from "react";
import { Ticker } from "../interface/TickerInterface";

export const useFavTickers = () => {
  const [favTickers, setFavTickers] = useState<Ticker[]>([]);

  useEffect(() => {
    const storedFavs = localStorage.getItem("favTickers");
    if (storedFavs) {
      try {
        const parsed = JSON.parse(storedFavs);
        console.log('Loaded favorites from localStorage:', parsed);
        setFavTickers(parsed);
      } catch (error) {
        console.error('Error parsing favorites from localStorage:', error);
        setFavTickers([]);
      }
    }
  }, []);

  const toggleFav = (ticker: Ticker) => {
    console.log('Toggling favorite for ticker:', ticker);
    setFavTickers((prevFavs) => {
      const isAlreadyFav = prevFavs.some((fav) => fav.id === ticker.id);
      console.log('Is already favorite:', isAlreadyFav);
      const updatedFavs = isAlreadyFav
        ? prevFavs.filter((fav) => fav.id !== ticker.id)
        : [...prevFavs, ticker];

      console.log('Updated favorites:', updatedFavs.length, 'items');
      localStorage.setItem("favTickers", JSON.stringify(updatedFavs));
      return updatedFavs;
    });
  };

  const isFavorite = (ticker: Ticker) => {
    return favTickers.some((fav) => fav.id === ticker.id);
  };

  return { favTickers, toggleFav, isFavorite };
};
