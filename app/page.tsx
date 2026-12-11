import { Dashboard } from "@/widgets/dashboard";

import { SkipLinks } from "./components/SkipLinks";
import StructuredData from "./components/StructuredData";

export default function Home(): React.JSX.Element {
  return (
    <>
      <SkipLinks />
      <StructuredData />
      <Dashboard />
    </>
  );
}
