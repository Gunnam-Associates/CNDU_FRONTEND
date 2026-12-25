import { colorFamily, sampleColors, sortColors } from "./colorSort";

const c = (name, hexcode) => ({ name, hexcode });

test("groups real shop colours into the expected families", () => {
  expect(colorFamily(c("Coffee brown", "#6F4E37"))).toBe("brown");
  expect(colorFamily(c("Orange", "#FFA500"))).toBe("orange");
  expect(colorFamily(c("Baby pink", "#F4C2C2"))).toBe("pink");
  expect(colorFamily(c("Wine", "#800020"))).toBe("red");
  expect(colorFamily(c("Black", "#000"))).toBe("neutral");
  expect(colorFamily(c("Multi Color", "#000"))).toBe("multi");
});

test("sorts by family, light to dark, without changing the input", () => {
  const input = [c("Navy", "#000080"), c("Maroon", "#800000"), c("White", "#FFFFFF"), c("Red", "#FF0000")];
  expect(sortColors(input).map((x) => x.name)).toEqual(["Red", "Maroon", "Navy", "White"]);
  expect(input[0].name).toBe("Navy");
});

test("samples evenly and keeps both ends", () => {
  const list = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  expect(sampleColors(list, 4)).toEqual([0, 3, 6, 9]);
  expect(sampleColors([1, 2], 4)).toEqual([1, 2]);
});
