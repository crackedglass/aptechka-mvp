import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { BottomNavigation, Button, Field } from "../src/shared/ui";

test("Actions are non-submitting by default and plan submissions keep their native intent", () => {
  assert.match(render(h(Button, { children: "Назад" })), /type="button"/);

  const stop = render(
    h(Button, {
      type: "submit",
      value: "stop",
      formNoValidate: true,
      children: "Просмотр остановки",
    }),
  );
  assert.match(stop, /type="submit"/);
  assert.match(stop, /value="stop"/);
  assert.match(stop, /formnovalidate/i);
});

test("Catalog selections and optional plan dates retain their form values and validation", () => {
  const name = render(
    h(Field, {
      label: "Название",
      name: "name",
      value: "Тест",
      onChange() {},
      maxLength: 200,
    }),
  );
  assert.match(name, /name="name"/);
  assert.match(name, /value="Тест"/);
  assert.match(name, /maxLength="200"/i);
  assert.match(name, /required/);

  const end = render(
    h(Field, { label: "Конец", name: "end", type: "date", required: false }),
  );
  assert.doesNotMatch(end, /required/);
});

test("The bottom bar marks only the current destination", () => {
  const items = [
    { id: "home", icon: "home", label: "Обзор" },
    { id: "plan", icon: "calendar", label: "План" },
  ];
  const bar = (activeId: string) =>
    render(h(BottomNavigation, { items, activeId, onSelect() {} }));

  assert.match(
    bar("plan"),
    /<button[^>]*aria-label="План"[^>]*aria-current="page"/,
  );
  assert.equal(bar("plan").match(/aria-current/g)?.length, 1);
  assert.doesNotMatch(bar("profile"), /aria-current/);
});
