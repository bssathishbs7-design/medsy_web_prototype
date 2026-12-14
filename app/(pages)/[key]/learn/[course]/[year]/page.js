import dynamic from "next/dynamic";
import "../../../../../styles/scss/year.scss";
const VerticalCards = dynamic(() =>
  import("../../../../../components/verticalCards")
);
const Banner = dynamic(() => import("../../../../../components/banner"));
import getSubjectData, {
  getSeoContentData,
} from "../../../../../helper/apicalls/year";
const Loader = dynamic(() => import("../../../../../loading"));
const SecondHeader = dynamic(() =>
  import("../../../../../components/secondHeader")
);
import { cookies } from "next/headers";
import {
  getComponentCompletionStatusData,
  getComponentCompletionStatusYearData,
} from "../../../../../helper/apicalls/common/componentCompletion";
import { isTokenValid } from "../../../../../commonFunction/commonFunction";

let isLoading = true;
const getdata = async (year, token) => {
  isLoading = true;
  try {
    const res = await getSubjectData(year, token);
    isLoading = false;
    return res.json();
  } catch (error) {
    isLoading = false;
    return error;
  }
};
const getSeodata = async (year, token) => {
  isLoading = true;
  try {
    const res1 = await getSeoContentData(year, token, "year");
    isLoading = false;
    return res1.json();
  } catch (error) {
    isLoading = false;
    return error;
  }
};

const getCompletionData = async (year, token) => {
  if (isTokenValid(token)) {
    isLoading = true;
    try {
      const res2 = await getComponentCompletionStatusYearData(
        "year",
        year,
        token
      );
      const data = await res2.json();
      const finalData = Array.isArray(data) ? data[0] : data;
      isLoading = false;
      return finalData;
    } catch (error) {
      isLoading = false;
      return error;
    }
  }
};

const page = async ({ params }) => {
  const { course, year } = await params;
  const cookieStore = await cookies();
  const token = cookieStore?.get("token")?.value;
  const data = await getdata(year, token);
  const seodata = await getSeodata(year, token, "year");
  const componentCompletionCount = await getCompletionData(year, token, "year");

  return (
    <>
      {isLoading && <Loader />}

      <div className="year-main-container">
        <SecondHeader />
        <div className="year-container d-flex-gap-row">
          <VerticalCards
            data={data}
            componentCompletionCount={componentCompletionCount}
          />
          <Banner seodata={seodata} />
        </div>
      </div>
    </>
  );
};

export default page;
