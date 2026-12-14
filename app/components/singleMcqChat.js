"use client";

import dynamic from "next/dynamic";
import Image from "next/image";

const FormControl = dynamic(() => import("@mui/material/FormControl"), { ssr: false });
const FormControlLabel = dynamic(() => import("@mui/material/FormControlLabel"), { ssr: false });
const Radio = dynamic(() => import("@mui/material/Radio"), { ssr: false });
const RadioGroup = dynamic(() => import("@mui/material/RadioGroup"), { ssr: false });


const SingleMcqChat = ({ answeredValues }) => {
  return (
    <div className='single-mcq-chat-container'>
      {answeredValues?.question?.length > 0 &&
        answeredValues?.options?.length > 0 && (
          <div className='mcq-question-container'>
            {isLoading && !isCrtAnswer ? (
              <div className='mcq-loader-container d-flex'>
                <Image src={OnTimeMcqLoader} width={100} height={100} alt='' />
              </div>
            ) : isCrtAnswer ? (
              <Image
                src={CorrectAnswerLoader}
                alt='alt'
                width={150}
                height={150}
              />
            ) : (
              <>
                <div className='question-container d-flex'>
                  <p className='question'>
                    {answeredValues?.question &&
                    typeof answeredValues?.question == "object"
                      ? `1. ${Object.values(data?.question)[0]}`
                      : answeredValues?.question}
                  </p>
                </div>
                <div className='answer-container d-flex-col d-flex-al w-100'>
                  <FormControl className='answer-options'>
                    <RadioGroup
                      aria-labelledby='demo-radio-buttons-group-label'
                      name='radio-buttons-group'
                    >
                      {answeredValues?.options?.length &&
                        answeredValues?.options?.map((val, key) => {
                          return (
                            <div
                              key={key}
                              onChange={(e) =>
                                setchoosedoption(Object.keys(val)[0])
                              }
                              onFocus={() => setisSubmitted(false)}
                              className={
                                !isSubmitted
                                  ? choosedoption == Object.keys(val)[0]
                                    ? " answer correct-answer"
                                    : "answer"
                                  : // : "answer"
                                  answeredValue == Object.keys(val)[0]
                                  ? crtAnswer == answeredValue
                                    ? " answer correct-answer"
                                    : "answer wrong-answer"
                                  : "answer"
                              }
                            >
                              <FormControlLabel
                                value={val && Object.values(val)[0]}
                                control={
                                  <Radio
                                    sx={{
                                      "&.Mui-checked": { color: "#00A575" },
                                    }}
                                  />
                                }
                                label={val && Object.values(val)[0]}
                                key={key}
                              />
                            </div>
                          );
                        })}
                    </RadioGroup>
                  </FormControl>
                  <div className='mcq-btn-container d-flex gap-8'>
                    <button
                      className='mcq-submit-btn cursor-ptr'
                      onClick={validate}
                    >
                      Submit
                    </button>

                    {/* {isSubmitted
                  ? !data?.length && (
                      <button
                        className="mcq-submit-btn cursor-ptr"
                        onClick={getData}
                      >
                        Next
                      </button>
                    )
                  : ""} */}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
    </div>
  );
};

export default SingleMcqChat;
