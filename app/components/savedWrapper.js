"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Cookies from "js-cookie";
import "../styles/scss/components/savedWrapper.scss";
import { getSaveNotesData } from "../helper/apicalls/common/saveNotes";
import { useSearchParams } from "next/navigation";

const Loader = dynamic(() => import("../loading"));
const SavedCard = dynamic(() => import("../components/savedCard"));
const SwitchStyleHeader = dynamic(() => import("./switchStyleHeader"));
const MobileViewGridPopup = dynamic(() => import("./mobileViewGridPopup"));
const LoginIndicationPopUp = dynamic(() => import("./loginIndicationPopUp"));

const SavedWrapper = () => {
  const searchParams = useSearchParams();
  const type = searchParams.get("type");

  const token = Cookies.get("token");
  const [saved, setSaved] = useState(null);
  const [refresh, setRefresh] = useState(false);
  const [isGrid, setIsGrid] = useState(true);
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedType, setSelectedType] = useState(type ? type : "");

  const [openLoginIndicationPopup, setOpenLoginIndicationPopup] =
    useState(false);

  const handleRefresh = () => {
    setRefresh((prev) => !prev);
  };

  const getdata = async () => {
    try {
      if (!token) {
        setOpenLoginIndicationPopup(true);
        return;
      }
      setIsLoading(true);
      let res = "";
      if (selectedType && selectedType !== "") {
        res = await getSaveNotesData(token, selectedType);
      } else {
        res = await getSaveNotesData(token);
      }
      const response = res.json();
      setIsLoading(false);
      return response;
    } catch (error) {
      setIsLoading(false);
      return error;
    }
  };
  useEffect(() => {
    const fetchData = async () => {
      const saved = await getdata();
      setSaved(saved || []);
    };

    fetchData();
  }, [refresh, selectedType]);

  useEffect(() => {
    const type = searchParams.get("type");
    if (type) {
      setSelectedType(type);
    } else {
      setSelectedType("");
    }
  }, [searchParams]);

  return (
    <div className="saved-wrapper">
      {openLoginIndicationPopup && (
        <LoginIndicationPopUp
          openLoginIndicationPopup={openLoginIndicationPopup}
          setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
        />
      )}
      <div className="grid-list-view">
        <SwitchStyleHeader
          isGrid={isGrid}
          setIsGrid={setIsGrid}
          saved={true}
          selectedType={selectedType}
          setOpen={setOpen}
          topic={"Saved"}
        />

        <MobileViewGridPopup
          open={open}
          setOpen={setOpen}
          isGrid={isGrid}
          setIsGrid={setIsGrid}
        />
      </div>

      {isLoading && <Loader />}

      <div className={isGrid ? "saved-grid-view " : "saved-list-view"}>
        {saved !== null && (
          <>
            {saved?.length > 0
              ? saved?.map((val) => {
                  return (
                    <SavedCard
                      val={val}
                      key={val?.id}
                      handleRefresh={handleRefresh}
                      isGrid={isGrid}
                      className="cards"
                    />
                  );
                })
              : "No Saved Data"}
          </>
        )}
      </div>
    </div>
  );
};

export default SavedWrapper;
