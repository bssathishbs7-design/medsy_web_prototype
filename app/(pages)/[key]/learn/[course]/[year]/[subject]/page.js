import dynamic from "next/dynamic";
import getTopicsData from "../../../../../../helper/apicalls/subject";
import "../../../../../../styles/scss/subject.scss";
const SubjectMain = dynamic(() =>
  import("../../../../../../components/subjectMain")
);
import getLayersCount from "../../../../../../helper/apicalls/common/layersCount";
const Loader = dynamic(() => import("../../../../../../loading"));
import { cookies } from "next/headers";
let isLoading = false;

const fetchData = async (subject, token) => {
  isLoading = true;
  try {
    const layercount = await getLayersCount(subject, token).then((res) =>
      res.json()
    );

    const has_3_layers = layercount?.has_3_layers;

    const data = await getTopicsData(subject, has_3_layers, token).then((res) =>
      res.json()
    );
    isLoading = false;
    return {
      data,
      layerscount: layercount,
    };
  } catch (error) {
    isLoading = false;

    console.log(error);
    return { data: [] };
  }
};

const page = async ({ params }) => {
  const { course, year, subject } = await params;

  const cookieStore = await cookies();
  const token = cookieStore?.get("token")?.value;

  const { data, layerscount } = await fetchData(subject, token);

  return (
    <>
      {isLoading && <Loader />}

      <div className="subject-container d-flex-gap-col">
        <SubjectMain
          data={data}
          layerscount={"subject"}
          has_3_layers={layerscount?.has_3_layers}
        />
      </div>
    </>
  );
};

export default page;
