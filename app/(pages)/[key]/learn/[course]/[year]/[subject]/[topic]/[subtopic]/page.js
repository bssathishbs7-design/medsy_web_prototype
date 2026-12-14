import dynamic from "next/dynamic";
const SubjectMain = dynamic(() =>
  import("../../../../../../../../components/subjectMain")
);
import getLayer2Data from "../../../../../../../../helper/apicalls/subtopic";
import "../../../../../../../../styles/scss/subject.scss";
import getLayersCount from "../../../../../../../../helper/apicalls/common/layersCount";
const LessonNotesMain = dynamic(() =>
  import("../../../../../../../../components/lessonNotesMain")
);
import getSelectionData from "../../../../../../../../helper/apicalls/components/componentSelection";
const Loader = dynamic(() => import("../../../../../../../../loading"));
import { cookies } from "next/headers";

let isLoading = false;

const fetchData = async (subject, subtopic, selectionpath, token) => {
  isLoading = true;
  try {
    const layerscount = await getLayersCount(subject, token).then((res) =>
      res.json()
    );

    const [data, selectionData] = await Promise.all([
      getLayer2Data(subtopic, layerscount?.has_3_layers, token).then((res) =>
        res.json()
      ),
      getSelectionData(selectionpath, token).then((res) => res.json()),
    ]);
    isLoading = false;
    return {
      data,
      selectionData: layerscount?.has_3_layers
        ? selectionData[0]?.layer2 ?? []
        : selectionData[0]?.layer3 ?? [],
      layerscount,
    };
  } catch (error) {
    isLoading = false;

    console.log(error);
    return { data: [], selectionData: [], layerscount: {} };
  }
};

const page = async ({ params }) => {
  const { course, year, subject, topic, subtopic } = await params;
  const selectionpath = `?course=${course}&year=${year}&subject=${subject}`;

  const cookieStore = await cookies();
  const token = cookieStore?.get("token")?.value;
  const { data, selectionData, layerscount } = await fetchData(
    subject,
    subtopic,
    selectionpath,
    token
  );

  return (
    <>
      {isLoading && <Loader />}
      {layerscount?.has_3_layers ? (
        <div className="subject-container d-flex-gap-col">
          <SubjectMain
            data={data}
            selectionData={selectionData}
            layerscount={layerscount?.has_3_layers ? "layer2" : "layer3"}
            has_3_layers={layerscount?.has_3_layers}
          />
        </div>
      ) : (
        <LessonNotesMain
          data={data}
          layerscount={"layer3"}
          selectionData={selectionData}
          has_3_layers={layerscount?.has_3_layers}
        />
      )}
    </>
  );
};

export default page;
