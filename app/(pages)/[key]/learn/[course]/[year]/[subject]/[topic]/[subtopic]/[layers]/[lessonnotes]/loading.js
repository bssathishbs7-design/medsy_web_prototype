import dynamic from "next/dynamic";
const Loader = dynamic(() => import("../../../../../../../../../../loading"));
export default function Loading() {
  return <Loader />;
}
