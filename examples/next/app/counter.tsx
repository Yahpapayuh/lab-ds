"use client";

import { useState } from "react";
import { Button } from "@yuhpapayuh/lab-ds";

// Client Component: checks event handlers and state work with the package.
export function Counter() {
  const [count, setCount] = useState(0);
  return <Button onClick={() => setCount((c) => c + 1)}>Clicked {count} times</Button>;
}
