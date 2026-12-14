import dynamic from "next/dynamic";
import "../../../../styles/scss/course.scss";
import getYearData from "../../../../helper/apicalls/course";
const YearCard = dynamic(() => import("../../../../components/yearCard"));
const Loader = dynamic(() => import("../../../../loading"));
import { cookies } from "next/headers";

let isLoading = true;

const getdata = async (id, token) => {
  isLoading = true;
  try {
    const res = await getYearData(id, token);
    isLoading = false;
    return res.json();
  } catch (error) {
    isLoading = false;
    return error;
  }
};
const page = async ({ params }) => {
  const { course } = await params;

  const cookieStore = await cookies();
  const token = cookieStore?.get("token")?.value;

  const data = await getdata(course, token);
  return (
    <>
      {isLoading && <Loader />}
      <div className="course-container d-flex-gap-row ">
        <div className="learn-container w-100">
          <YearCard data={data} />
        </div>
      </div>
    </>
  );
};

export default page;
