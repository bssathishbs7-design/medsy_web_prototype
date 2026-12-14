'use client';
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import '../styles/scss/components/fillInTheBlanks.scss';
import { usePathname } from 'next/navigation';
import Cookies from 'js-cookie';

import MessageIcon from '../../public/assests/svg/messageIcon.svg';
import Brain from '../../public/assests/svg/brainIcon.svg';
import { getLessonNotesFillUpData } from '../helper/apicalls/components/fillInTheBlanks';

const ConversationalChat = dynamic(() => import('./conversationalChat'), { ssr: false });
const Typewriter = dynamic(() => import('./typeWriter'), { ssr: false });
// import LoginIndicationPopUp from './loginIndicationPopUp';
// import OnTimeLoader from '../../public/assests/gif/ontimeLoader.gif';

const FillInTheBlanksComponent = ({
  fillupsId,
  currentlayer,
  content,
  componentsPermissionData,
  setOpenCommon,
  setOpenType,
}) => {
  const [fillupsdata, setfillupsdata] = useState([]);
  const [fillupsValue, setfillupsValue] = useState('');
  const [isLoading, setisLoading] = useState(false);
  const path = usePathname();
  const pathnames = path?.split('/').filter((val) => val != '');
  const [answeredValues, setansweredValues] = useState([
    content && {
      system: content?.content ? content?.content?.question : content?.question,
    },
  ]);

  // const [openLoginIndicationPopup, setOpenLoginIndicationPopup] =
  //   useState(false);

  const [isComplete, setisComplete] = useState(false);
  const [crtAnswer, setcrtAnswer] = useState(
    content && content?.content
      ? content?.content?.correct_answer
      : content?.correct_answer
  );
  const [explanation, setexplanation] = useState(
    content && content?.content
      ? content?.content?.explanation
      : content?.explanation
  );
  const [totalMarks, settotalMarks] = useState(0);
  const token = Cookies.get('token');
  const isHavePermission = componentsPermissionData?.some(
    (val) => val?.name == 'CTC'
  );

  const getdata = async () => {
    setfillupsValue('');
    setisLoading((prev) => !prev);
    setisComplete(false);
    // if (first == 0) setfirst((prev) => prev + 1);
    // if (first < 4) {
    try {
      const res = await getLessonNotesFillUpData(
        'fillups',
        currentlayer,
        pathnames[pathnames?.length - 1],
        token
      );
      const data = await res.json();

      if (data) {
        setfillupsdata(data && data[0]?.question);
        setansweredValues((prev) => [
          ...prev,
          { system: data && `${data[0]?.question}` },
        ]);
        setexplanation(data && data[0]?.explanation);
        setcrtAnswer(data && data[0]?.answer);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setisLoading((prev) => !prev);
    }
  };
  const handleChange = (e) => {
    setfillupsValue(e.target.value);
  };
  const getvalidate = async () => {
    // const responseData = {
    //   question: content,
    //   answer: fillupsValue,
    // };
    if (path.includes('/saved')) {
      setOpenType('restriction');
      setOpenCommon(true);
      return;
    }
    if (!token) {
      setOpenType('login');
      setOpenCommon(true);
      return;
    }
    if (!isHavePermission) {
      setOpenType('subscription');
      setOpenCommon(true);
      return;
    }
    if (fillupsValue?.length == 0) return;

    setansweredValues((prev) => [...prev, { user: fillupsValue }]);
    // setfirst((prev) => prev + 1);
    // try {
    //   const res = await lessonNotesFillupsValidationApi(
    //     pathnames[pathnames?.length - 1],
    //     currentlayer,
    //     "fillups",
    //     responseData,
    //     token
    //   );
    //   const data = await res.json();

    //   console.log(fillupsValue, crtAnswer);

    setansweredValues((prev) => [
      ...prev,
      {
        systemans: crtAnswer,
      },
    ]);
    setfillupsValue('');

    // data?.length && data[0]?.validation && settotalMarks((prev) => prev + 1);
    // if (first < 4) {
    //   getdata();
    // }
    // setcrtAnswer(data?.length && data[0]?.correctanswer);
    // } catch (error) {
    //   console.log(error);
    // } finally {
    //   setisLoading((prev) => !prev);
    // }
    setisComplete(true);
  };
  const handleEnter = (e) => {
    if (e.key == 'Enter') getvalidate();
  };

  return (
    <div className='fill-in-the-blanks-container d-flex-col gap-8 w-100'>
      <span className='fill-in-the-blanks-title d-flex-al gap-8'>
        <Image src={Brain} alt='' width={24} height={24} /> Fill in the blanks
      </span>
      {/* {openLoginIndicationPopup && (
        <LoginIndicationPopUp
          openLoginIndicationPopup={openLoginIndicationPopup}
          setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
        />
      )} */}
      <ConversationalChat
        answeredValues={answeredValues}
        isLoading={isLoading}
        crtAnswer={crtAnswer}
        isFillups={true}
        userValue={fillupsValue}
      />

      {!isComplete && !isLoading && (
        <div className={'fill-in-the-blanks-answer d-flex-jb'}>
          <input
            type='text'
            placeholder='Enter the missing word'
            className={'w-100'}
            value={fillupsValue}
            onChange={handleChange}
            disabled={isComplete}
            onKeyDown={(e) => handleEnter(e)}
          />

          <Image
            src={MessageIcon}
            alt='alt'
            width={20}
            height={20}
            onClick={() => getvalidate()}
            className={`cursor-ptr ${isComplete && 'disabled'}`}
          />
        </div>
      )}
      {isComplete && <hr></hr>}
      {isComplete && (
        <span className='fill-in-the-blanks-crt-answer d-flex-col gap-8'>
          <span className='title-exp'> Explanation:</span>
          <span className='fill-in-the-blanks-crt-answer-text d-flex-col gap-8'>
            <Typewriter text={explanation} />

            <button
              className='fillups-need-more-btn cursor-ptr'
              onClick={() => getdata()}
            >
              Get More Question
            </button>
          </span>
        </span>
      )}
    </div>
  );
};

export default FillInTheBlanksComponent;
