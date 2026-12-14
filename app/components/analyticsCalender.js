import React, { useState, useCallback } from "react";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateCalendar, PickersDay } from "@mui/x-date-pickers";
import "../styles/scss/components/analyticsCalender.scss";
import dayjs from "dayjs";
import "dayjs/locale/en-gb";


const CalenderComp = ({ activeDates }) => {
  const [selectedDate, setSelectedDate] = useState(dayjs());

  const handleMonthChange = useCallback((newMonth) => {
    setSelectedDate(newMonth);
  }, []);

  const handleYearChange = useCallback(
    (newYear) => {
      if (selectedDate.isValid()) {
        const updatedDate = selectedDate
          .month(selectedDate.month())
          .date(selectedDate.date())
          .year(newYear);

        if (updatedDate.isValid()) {
          setSelectedDate(updatedDate);
        } else {
        }
      } else {
        console.error(selectedDate);
      }
    },
    [selectedDate]
  );

  return (
    <div className="Calender-component-main-wrapper">
      <p className="dates-active">Dates Active</p>
      <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="en-gb">
        <DateCalendar
          value={selectedDate}
          onChange={(newDate) => setSelectedDate(newDate)}
          onMonthChange={handleMonthChange}
          onYearChange={handleYearChange}
          showDaysOutsideCurrentMonth={true}
          disableHighlightToday={false}
          className="calender-wrapper"
          dayOfWeekFormatter={(date) =>
            dayjs(date).format("dd").charAt(0).toLowerCase()
          }
          slots={{
            day: (props) => {
              const { day, outsideCurrentMonth, selected, ...other } = props;
              const formatteddate = day.format("YYYY-MM-DD");

              const isActive = activeDates?.includes(formatteddate);
              const formattedDay = day.format("DD");

              return (
                <PickersDay
                  {...other}
                  day={day}
                  outsideCurrentMonth={outsideCurrentMonth}
                  formatteddate={formatteddate}
                  selected={isActive}
                  className={isActive ? "Mui-selected active-date" : ""}
                  sx={{
                    "&.Mui-selected": {
                      backgroundColor: "#00af75 !important",
                      color:
                        "var(--analyticsCalenderSelectedTextColor) !important",
                      width: "22px !important",
                      height: "25px !important",
                      borderRadius: "5px !important",
                      display: "flex !important",
                      fontWeight: "500",
                    },
                    "&:not(.Mui-selected)": {
                      width: "22px !important",
                      height: "25px !important",
                      color: "var(--analyticsCalenderTextColor) !important",
                    },
                    "&.MuiPickersDay-root": {
                      pointerEvents: formatteddate ? "none" : "auto",
                      opacity: outsideCurrentMonth ? 0.5 : 1,
                    },
                  }}
                >
                  {formattedDay}
                </PickersDay>
              );
            },
          }}
        />
      </LocalizationProvider>
    </div>
  );
};

export default CalenderComp;
