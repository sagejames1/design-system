// @ts-check
import { useEffect } from "react";
import Showcase from "./pages/Showcase.jsx";

export default function App() {
  // The page renders after the browser has tried to jump to a #hash, so jump again
  useEffect(() => {
    let id;
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return; // a malformed hash such as #%E0 is not an anchor on this page
    }
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return <Showcase />;
}
