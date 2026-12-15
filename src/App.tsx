import { Title } from "@solidjs/meta";
import { Loading } from "solid-js";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";
import { initHistoryPersistence } from "./lib/history";
import { Router } from "./router";
import "./App.css";

export default function App() {
  // Store riwayat disinkronkan ke localStorage dari root (reactive owner).
  initHistoryPersistence();

  return (
    <Router>
      {(props) => (
        <>
          <Title>kalku. — kalkulator saham yang tenang</Title>
          <SiteHeader />
          <Loading fallback={null}>{props.children}</Loading>
          <SiteFooter />
        </>
      )}
    </Router>
  );
}
