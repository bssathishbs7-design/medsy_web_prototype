import dynamic from "next/dynamic";
import "../../../../../../../../../../styles/scss/layers.scss";
const LessonNotesMain = dynamic(() =>
  import("../../../../../../../../../../components/lessonNotesMain")
);
import getLayersCount from "../../../../../../../../../../helper/apicalls/common/layersCount";
import getSelectionData from "../../../../../../../../../../helper/apicalls/components/componentSelection";
const Loader = dynamic(() => import("../../../../../../../../../../loading"));
import { cookies } from "next/headers";

const fetchData = async (subject, layers, selectionpath, token) => {
  try {
    const layerscount = await getLayersCount(subject, token).then((res) =>
      res.json()
    );

    const [selectionData] = await Promise.all([
      getSelectionData(selectionpath, token).then(async (res) => {
        return res.json();
      }),
    ]);

    return {
      selectionData: selectionData[0]?.layer3,
      layerscount,
    };
  } catch (error) {
    console.log(error);
    return { selectionData: [], layerscount: {} };
  }
};

const page = async ({ params }) => {
  const { course, year, subject, topic, subtopic, layers, lessonnotes } =
    await params;
  const selectionpath = `?course=${course}&year=${year}&subject=${subject}`;

  const cookieStore = await cookies();
  const token = cookieStore?.get("token")?.value;

  const { selectionData, layerscount } = await fetchData(
    subject,
    lessonnotes,
    selectionpath,
    token
  );

  return (
    <>
      {data?.length && <Loader />}
      <LessonNotesMain
        layerscount={layerscount}
        selectionData={selectionData}
        has_3_layers={layerscount?.has_3_layers}
      />
    </>
  );
};

export default page;
