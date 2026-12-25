import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";

export const uniqueByHex = (colors = []) =>
  colors.filter((color, idx, self) => self.findIndex((c) => c.hexcode === color.hexcode) === idx);

export default function useColors() {
  const { apiurl } = useSelector((state) => state.auth);
  const [colors, setColors] = useState([]);

  useEffect(() => {
    axios
      .get(`${apiurl}/colors/`)
      .then((response) => setColors(uniqueByHex(response.data)))
      .catch((error) => console.error("Error fetching colors:", error));
  }, [apiurl]);

  return colors;
}
