import { defineEventHandler, getQuery } from "h3";

export default defineEventHandler((event) => {
  const q = (getQuery(event).q as string) || "";

  const data = [
    { value: 10, label: "Ананас" },
    { value: 11, label: "Арбуз" },
    { value: 12, label: "Вишня" },
    { value: 13, label: "Грейпфрут" },
  ];

  if (q.length < 3) return [];

  return data.filter((item) =>
    item.label.toLowerCase().includes(q.toLowerCase()),
  );
});
