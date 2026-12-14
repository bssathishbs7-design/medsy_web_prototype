import InputAdornment from "@mui/material/InputAdornment";
import ListSubheader from "@mui/material/ListSubheader";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import TextField from "@mui/material/TextField";

import React, { useState, useMemo, useEffect } from "react";
import COUNTRIES_DATA from "../../public/assests/json/countries.json";
import "../styles/scss/common/countryPicker.scss";

function DropDownInputAdornment({ isOpen, onClick, singup }) {
  return (
    <div
      style={{
        marginBottom: singup ? "5px !important" : "5px",
      }}
      onClick={onClick}
      className={`country-picker-icon-container ${
        isOpen ? "drop-down-arrow-icon-open" : ""
      } `}
    >
      <img
        src="/assests/svg/mobileDropdwonArrow.svg"
        alt="dropdown-arrow-icon"
      />
    </div>
  );
}

const CountryPicker = ({
  placeholder = "",
  label,
  onSelect,
  selectedValue,
  defaultCountryCode,
  onChangeInput,
  inputValue,
  isError = false,
  mobileInputName = "",
  disabled = false,
  onChange,
  singup,
  linked,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [inputFocus, setInputFocus] = useState(false);
  const [selectedCountryCode, setSelectedCountryCode] = useState(
    defaultCountryCode ?? "",
  );

  const onOpen = () => {
    if (disabled) return;
    setIsOpen(true);
  };
  const onClose = () => {
    setIsOpen(false);
    setSearchTerm("");
  };
  const onToggle = () => {
    if (disabled) return;
    setIsOpen((state) => !state);
  };

  const defaultSelectedItem = useMemo(() => {
    return (
      COUNTRIES_DATA?.find((item) => item?.code === defaultCountryCode) || {}
    );
  }, [defaultCountryCode]);

  useEffect(() => {
    if (onSelect && defaultSelectedItem?.dial_code) {
      onSelect(defaultSelectedItem); // send FULL object
    }
  }, [onSelect, defaultSelectedItem]);

  const filteredCountryData = useMemo(() => {
    const term = searchTerm.replaceAll(/ /gi, "").toLowerCase();

    if (!searchTerm) return COUNTRIES_DATA;

    return COUNTRIES_DATA?.filter(
      (item) =>
        item?.dial_code?.includes(term) ||
        item?.name?.replaceAll(/ /gi, "").toLowerCase().includes(term),
    );
  }, [searchTerm, COUNTRIES_DATA]);

  const onSearchCountry = (event) => {
    setSearchTerm(event?.target?.value);
  };

  const handleChange = (event) => {
    const selected = COUNTRIES_DATA.find((c) => c.code === event.target.value);

    if (onSelect && selected) {
      onSelect(selected); // send FULL country object
    }
  };

  return (
    <div
      className={`country-picker-container country-picker-${
        isOpen || inputFocus ? "focus" : ""
      } country-picker-${isError ? "error" : ""}
        ${disabled ? "disabled" : ""}
        ${singup ? "singup" : ""}
        ${linked ? "linked" : ""}
        `}
    >
      <p
        className={`country-picker-label country-picker-label-${
          isOpen || inputFocus ? "focus" : ""
        } country-picker-label-${isError ? "error" : ""}`}
      >
        {label}
      </p>
      <Select
        open={isOpen}
        onOpen={onOpen}
        onClose={onClose}
        onBlur={onClose}
        defaultValue={defaultCountryCode}
        value={selectedValue?.code}
        // MenuProps={{
        //   disableAutoFocusItem: true,
        //   PaperProps: {
        //     style: {
        //       maxHeight: 300,
        //       // minWidth:250,
        //       // width: "25.5%",
        //     },

        //   },
        //   getContentAnchorEl: null,
        //   anchorOrigin: {
        //     vertical: "bottom",
        //     horizontal: "left",
        //   },
        //   transformOrigin: {
        //     vertical: "top",
        //     horizontal: "left",
        //   },
        // }}
        MenuProps={{
          disableAutoFocusItem: true,
          PaperProps: {
            className: "responsive-country-menu",
            style: {
              maxHeight: 300,
            },
          },
          getcontentanchorel: null,
          anchorOrigin: {
            vertical: "bottom",
            horizontal: "left",
          },
          transformOrigin: {
            vertical: "top",
            horizontal: "left",
          },
        }}
        onChange={handleChange}
        className={`country-picker-dropdown country-picker-dropdown-${
          isOpen || inputFocus ? "focus" : ""
        } country-picker-dropdown-${isError ? "error" : ""}`}
        renderValue={(item) => {
          const selectedValue = COUNTRIES_DATA.find((key) => key.code === item);
          return (
            <p className="selected-value">
              <img
                width="25"
                src={selectedValue?.image || defaultSelectedItem?.image}
                alt={defaultSelectedItem?.code}
              />
              {selectedValue?.dial_code || defaultSelectedItem?.dial_code}
            </p>
          );
        }}
        IconComponent={() => (
          <DropDownInputAdornment
            isOpen={isOpen}
            onClick={onToggle}
            singup={singup}
          />
        )}
      >
        <ListSubheader>
          <TextField
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <img
                    src="/assests/svg/searchIcon.svg"
                    alt="dropdown-arrow-icon"
                  />
                </InputAdornment>
              ),
            }}
            fullWidth
            size="small"
            autoComplete="off"
            placeholder="Search"
            autoFocus={false}
            onKeyDown={(e) => {
              if (e.key !== "Escape") {
                e.stopPropagation();
              }
            }}
            onChange={onSearchCountry}
            value={searchTerm}
          />
        </ListSubheader>
        {filteredCountryData?.length ? (
          filteredCountryData?.map((country, index) => (
            <MenuItem
              disabled={disabled}
              defaultValue={defaultCountryCode}
              key={country.dial_code + index}
              value={country?.code}
              sx={{
                fontSize: "14px",
                fontWeight: 500,
                color: "var(--secondaryTextColor) !important",
                "&:hover": {
                  backgroundColor: "#E8FFF0 !important",
                  color: "#00A575 !important",
                },
                "&.Mui-selected": {
                  backgroundColor: "#E8FFF0 !important",
                  color: "#00A575 !important",
                },
                "&.Mui-selected:hover": {
                  backgroundColor: "#E8FFF0 !important",
                  color: "#00A575 !important",
                },
              }}
            >
              <div className="country-picker-dropdown-container">
                <p className="selected-dial-code">
                  <img width="25" src={country?.image} alt={country.code} />
                  {country?.name}
                </p>
                <p className="country-picker-dial-code">{country?.dial_code}</p>
              </div>
            </MenuItem>
          ))
        ) : (
          <MenuItem disabled>No countries found</MenuItem>
        )}
      </Select>
      <input
        disabled={disabled}
        name={mobileInputName}
        type="tel"
        inputMode="numeric"
        value={inputValue}
        onChange={onChangeInput}
        onFocus={() => setInputFocus(true)}
        onBlur={() => setInputFocus(false)}
        className={
          singup ? "country-picker-input-signup" : "country-picker-input"
        }
        placeholder={placeholder}
        onKeyDown={(e) => {
          const allowedControlKeys = [
            "Backspace",
            "Delete",
            "ArrowLeft",
            "ArrowRight",
            "Tab",
            "Enter",
          ];

          const isDigit = /^\d$/.test(e.key);
          const isControl = allowedControlKeys.includes(e.key);
          const isMetaCombo = e.ctrlKey || e.metaKey;

          if (!isDigit && !isControl && !isMetaCombo) {
            e.preventDefault();
          }
        }}
      />
    </div>
  );
};

export default CountryPicker;
