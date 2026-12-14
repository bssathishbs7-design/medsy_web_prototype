import dynamic from "next/dynamic";
import "../../../../../../../styles/scss/subject.scss";
const SubjectMain = dynamic(() =>
  import("../../../../../../../components/subjectMain")
);
import getSubTopicsData from "../../../../../../../helper/apicalls/topic";
import getLayersCount from "../../../../../../../helper/apicalls/common/layersCount";
import getSelectionData from "../../../../../../../helper/apicalls/components/componentSelection";
const Loader = dynamic(() => import("../../../../../../../loading"));
import { cookies } from "next/headers";
let isLoading = false;
const fetchData = async (subject, topic, selectionpath, token) => {
  isLoading = true;
  try {
    const layerscount = await getLayersCount(subject, token).then((res) =>
      res.json()
    );
    const [data, selectionData] = await Promise.all([
      getSubTopicsData(topic, layerscount?.has_3_layers, token).then((res) =>
        res.json()
      ),
      getSelectionData(selectionpath, token).then((res) => res.json()),
    ]);

    isLoading = false;
    return {
      data,
      selectionData: layerscount?.has_3_layers
        ? selectionData[0]?.layer1 ?? []
        : selectionData[0]?.layer2 ?? [],
      layerscount,
    };
  } catch (error) {
    isLoading = false;

    console.log(error);
    return { data: [], selectionData: [], layerscount: {} };
  }
};

const page = async ({ params }) => {
  const { course, year, subject, topic } = await params;
  const selectionpath = `?course=${course}&year=${year}&subject=${subject}`;
  const cookieStore = await cookies();
  const token = cookieStore?.get("token")?.value;

  const { data, selectionData, layerscount } = await fetchData(
    subject,
    topic,
    selectionpath,
    token
  );

  return (
    <>
      {isLoading && <Loader />}

      <div className="subject-container d-flex-gap-col">
        <SubjectMain
          data={data}
          selectionData={selectionData}
          layerscount={layerscount?.has_3_layers ? "layer1" : "layer2"}
          layer={"layer1"}
          has_3_layers={layerscount?.has_3_layers}
        />
      </div>
    </>
  );
};

export default page;
