import specRows from "./specRows";

test("splits label lines into pairs", () => {
  expect(specRows("<strong>Fabric-Type :- </strong>Semi Kanchi <br/> <strong>work:- </strong> Weaving  <br/>"))
    .toEqual([["Fabric-Type", "Semi Kanchi"], ["work", "Weaving"]]);
});

test("leaves free text, links and unknown entities alone", () => {
  expect(specRows("A soft cotton fabric.")).toBeNull();
  expect(specRows("Wash:- Gentle<br/>Hand made with care")).toBeNull();
  expect(specRows("See https://example.com")).toBeNull();
  expect(specRows("Size:- 5&quot;")).toBeNull();
  expect(specRows("")).toBeNull();
});
