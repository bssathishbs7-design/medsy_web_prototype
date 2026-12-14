import dynamic from "next/dynamic";
const Loader = dynamic(() => import("../../../../../app/loading"));
export default function Loading() {
  return <Loader />;
}
