"use client";

import dynamic from "next/dynamic";
import React, { useState, useEffect } from "react";
import "../styles/scss/components/notesWrapper.scss";
import { getSelfNotesData } from "../helper/apicalls/notes";
import Cookies from "js-cookie";

const Loader = dynamic(() => import("../loading"), { ssr: false });
const NotesCard = dynamic(() => import("./notesCard"), { ssr: false });
const SwitchStyleHeader = dynamic(() => import("./switchStyleHeader"), { ssr: false });
const MobileViewGridPopup = dynamic(() => import("./mobileViewGridPopup"), { ssr: false });
const LoginIndicationPopUp = dynamic(() => import("./loginIndicationPopUp"), { ssr: false });


const NotesWrapper = () => {
  const [notes, setNotes] = useState(null);
  const [refresh, setRefresh] = useState(false);
  const [isGrid, setIsGrid] = useState(true);
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const token = Cookies.get("token");

  const [openLoginIndicationPopup, setOpenLoginIndicationPopup] =
    useState(false);

  const handleRefresh = () => {
    setRefresh((prev) => !prev);
  };
  const getdata = async () => {
    if (!token) {
      setOpenLoginIndicationPopup(true);
      return;
    }
    try {
      const res = await getSelfNotesData(token);
      setIsLoading(false);
      return res.json();
    } catch (error) {
      setIsLoading(false);
      return error;
    }
  };
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const notes = await getdata();
      setNotes(notes);
      setIsLoading(false);
    };

    fetchData();
  }, [refresh]);

  return (
    <div className='notes-wrapper'>
      {openLoginIndicationPopup && (
        <LoginIndicationPopUp
          openLoginIndicationPopup={openLoginIndicationPopup}
          setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
        />
      )}
      <div className='grid-list-view'>
        <SwitchStyleHeader
          isGrid={isGrid}
          setIsGrid={setIsGrid}
          topic={"Notes"}
          open={open}
          setOpen={setOpen}
        />
        <MobileViewGridPopup
          open={open}
          setOpen={setOpen}
          isGrid={isGrid}
          setIsGrid={setIsGrid}
        />
      </div>
      {isLoading ? <Loader /> : null}
      <div className={isGrid ? "notes-grid-view " : "notes-list-view"}>
        {notes?.length > 0
          ? notes?.map((val) => {
              return (
                <NotesCard
                  val={val}
                  key={val?.id}
                  handleRefresh={handleRefresh}
                  isGrid={isGrid}
                  className='cards'
                />
              );
            })
          : "No Notes Data"}
      </div>
    </div>
  );
};

export default NotesWrapper;
