"use client";
import "../styles/scss/components/card.scss";
import Image from "next/image";
import arrowIcon from "../../public/assests/svg/arrowIcon.svg";
import { usePathname, useRouter } from "next/navigation";
import ToolTipAndLink from "./toolTipAndLink";
import CircularProgress, {
  circularProgressClasses,
} from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";
import Cookies from "js-cookie";

const Card = ({
  data,
  isCollapse,
  isGrid,
  componentSel,
  componentCompletionCount,
}) => {
  const path = usePathname();
  const router = useRouter();
  const token = Cookies.get("token");
  const handleClick = (id) => {
    router.push(`${path}/${id}`);
  };

  function FacebookCircularProgress(props) {
    return (
      <Box sx={{ position: "relative" }}>
        <CircularProgress
          variant="determinate"
          sx={(theme) => ({
            height: 16,
            width: 16,
            color: theme.palette.grey[200],
            ...theme.applyStyles("dark", {
              color: theme.palette.grey[800],
            }),
          })}
          size={40}
          thickness={8}
          {...props}
          value={100}
        />
        <CircularProgress
          variant="determinate"
          disableShrink
          sx={(theme) => ({
            height: 16,
            width: 16,
            color: "#00A575",
            animationDuration: "550ms",
            position: "absolute",
            left: 0,
            [`& .${circularProgressClasses.circle}`]: {
              strokeLinecap: "round",
            },
            ...theme.applyStyles("dark", {
              color: "#00A575",
            }),
          })}
          size={40}
          thickness={8}
          {...props}
        />
      </Box>
    );
  }

  return (
    <div
      className={
        isGrid
          ? isCollapse
            ? "card-main-container grid-expand "
            : "card-main-container grid-normal"
          : " card-main-container d-flex-gap-col"
      }
      style={{ width: componentSel ? "100%" : "" }}>
      {data?.length > 0 ? (
        data?.map((item, key) => {
          const layercount =
            componentCompletionCount?.length > 0 &&
            componentCompletionCount[key]?.layer_count
              ? componentCompletionCount[key]?.layer_count
              : componentCompletionCount?.length > 0 &&
                componentCompletionCount[key]?.page_count
              ? componentCompletionCount[key]?.page_count
              : 0;

          const percentage =
            componentCompletionCount?.length > 0 &&
            (parseInt(
              componentCompletionCount[key]?.completed_count
                ? componentCompletionCount[key]?.completed_count
                : 0
            ) /
              parseInt(layercount)) *
              100;
          const val =
            (componentCompletionCount || {})[key]?.completed_count || 0;
          return (
            <div
              className={`card-container ${
                isGrid ? "grid-height" : "list-height"
              }`}
              key={key}
              onClick={() => handleClick(item.key)}>
              <div className="card-header">
                {isGrid ? (
                  <ToolTipAndLink
                    value={item?.name}
                    isGrid={isGrid}
                    zIndex={"10"}
                  />
                ) : (
                  <p>{item?.name}</p>
                )}
                <Image src={arrowIcon} width={16} height={16} alt="" />
              </div>
              {token && componentCompletionCount && (
                <div className="card-body">
                  <FacebookCircularProgress
                    variant="determinate"
                    value={percentage}
                  />
                  <p>
                    <ToolTipAndLink
                      value={`${
                        componentCompletionCount?.length > 0 ? val : "0"
                      } / ${layercount} ${
                        val > 0 ? "Completed" : "Not Completed"
                      }`}
                      zIndex={999}
                    />
                  </p>
                </div>
              )}
            </div>
          );
        })
      ) : (
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100%",
          }}>
          NO DATA AVAILABLE IN THIS PAGE
        </div>
      )}
    </div>
  );
};

export default Card;
