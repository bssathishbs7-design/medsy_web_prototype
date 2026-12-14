"use client";

import dynamic from "next/dynamic";
import "../../styles/scss/common/commonDropDown.scss";
// const KeyboardArrowDownOutlinedIcon = dynamic(
//   () => import('@mui/icons-material/KeyboardArrowDownOutlined'));
import { KeyboardArrowDownOutlined } from "@mui/icons-material";
import FormControl from "@mui/material/FormControl";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Typography from "@mui/material/Typography";

import { forwardRef } from "react";

const CustomIcon = forwardRef((props, ref) => (
  <KeyboardArrowDownOutlined
    {...props}
    ref={ref}
    style={{ cursor: "pointer", color: "#464747", fontSize: "16" }}
  />
));

const CommonDropdown = ({
  name,
  value,
  onChange,
  options,
  className = "common-card-select-dropdown",
  disabled = false,
  menuClassName = "common-dropdown-menu",
  placeholder = "Select value",
  optionValueKey = "key",
  optionLabelKey = "name",
  isIdbasedSelection,
}) => {
  return (
    <FormControl
      fullWidth
      variant="outlined"
      className={`common-card-select-dropdown w-100 ${className}`}>
      <Select
        displayEmpty
        value={value || ""}
        IconComponent={CustomIcon}
        onChange={(e) => onChange(e)}
        name={name}
        disabled={disabled}
        renderValue={(selectedKey) => {
          if (!selectedKey) {
            return (
              <Typography
                className="placeholder-para"
                color="var(--inputPlaceHolderText)">
                {placeholder}
              </Typography>
            );
          }
          const selectedOption = options?.find(
            (item) => item[optionValueKey] === selectedKey
          );
          return (
            <>
              {selectedOption
                ? selectedOption[optionLabelKey]
                : isIdbasedSelection && selectedKey
                ? options.find((data) => data.id === selectedKey).name
                : isIdbasedSelection && !selectedKey
                ? "Overall"
                : selectedKey}
            </>
          );
        }}
        MenuProps={{
          PaperProps: {
            sx: {
              "&.MuiPaper-root": {
                marginTop: "5px",
                boxShadow:
                  "0px 1px 3px 0px #5765751a, 0px 5px 5px 0px #57657514,0px 11px 7px 0px #5765750d, 0px 20px 8px 0px #57657503,0px 32px 9px 0px #57657500",
                maxHeight: "300px",
                minWidth: "100%",
              },
              "& .MuiMenuItem-root": {
                backgroundColor: "var(--primaryBackgroundColor)",
                fontSize: "14px",
                fontWeight: "500",
                color: "var(--secondaryTextColor) !important",
                textTransform: "capitalize",
                "&:hover": {
                  backgroundColor: "#E8FFF0!important",
                  color: "#00A575 !important",
                },
                " &.Mui-focusVisible": {
                  backgroundColor: "var(--primaryBackgroundColor)",
                  color: "var(--secondaryTextColor) !important",
                },
                "&.Mui-selected": {
                  backgroundColor: "#E8FFF0!important",
                  color: "#00A575 !important",
                },
              },
            },
          },
        }}>
        {options?.length > 0 &&
          options.map((item) => (
            <MenuItem
              key={
                isIdbasedSelection
                  ? item.id
                  : isIdbasedSelection && !item.id
                  ? "overall"
                  : item[optionValueKey]
              }
              value={
                isIdbasedSelection
                  ? item.id
                  : isIdbasedSelection && !item.id
                  ? "overall"
                  : item[optionValueKey]
              }
              className={menuClassName}>
              {item[optionLabelKey]}
            </MenuItem>
          ))}
      </Select>
    </FormControl>
  );
};

export default CommonDropdown;
