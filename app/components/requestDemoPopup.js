"use client";

import React, { useEffect, useState } from "react";
import "../styles/scss/components/requestDemoPopup.scss";
import RequestSuccessPopup from "./requestSuccessPopup";
import { postRequestApi } from "../helper/apicalls/notes";
import Loader from "../loading";

const SIZE_OPTIONS = [
  { value: "", label: "Select a range" },
  { value: "<250", label: "Under 250" },
  { value: "250-500", label: "250 – 500" },
  { value: "500-1000", label: "500 – 1,000" },
  { value: "1000+", label: "More than 1,000" },
];

const LMS_OPTIONS = [
  { value: "", label: "Select one" },
  { value: "none", label: "None — paper based" },
  { value: "moodle", label: "Moodle" },
  { value: "google", label: "Google Classroom" },
  { value: "inhouse", label: "In-house system" },
  { value: "other", label: "Other" },
];

const DEMO_TYPE_OPTIONS = [
  { value: "online", label: "Online" },
  { value: "offline", label: "Offline" },
];

const EMPTY_FORM = {
  institution: "",
  name: "",
  role: "",
  email: "",
  phone: "",
  size: "",
  lms: "",
  date: "",
  demoType: "",
  message: "",
};

const getTodayDateValue = () => new Date().toISOString().slice(0, 10);

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const RequestDemoPopup = ({ open, onClose }) => {
  const [isSuccessPopupOpen, setIsSuccessPopupOpen] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [formTried, setFormTried] = useState(false);
  const [formFailed, setFormFailed] = useState("");
  const [showLoader, setShowLoader] = useState(false);

  useEffect(() => {
    if (!open) {
      setFormData(EMPTY_FORM);
      setErrors({});
      setFormTried(false);
      setFormFailed("");
      setIsSuccessPopupOpen(false);
    }
  }, [open]);

  if (!open) return null;

  const validateField = (name, value) => {
    const trimmed = String(value || "").trim();
    switch (name) {
      case "institution":
        return trimmed ? "" : "Institution name is required";
      case "name":
        return trimmed ? "" : "Your name is required";
      case "email":
        if (!trimmed) return "Work email is required";
        return validateEmail(trimmed) ? "" : "Enter a valid work email";
      case "date":
        if (!trimmed) return "Demo date is required";
        if (trimmed < getTodayDateValue()) return "Pick a date from today onwards";
        return "";
      case "demoType":
        return trimmed ? "" : "Choose online or offline";
      default:
        return "";
    }
  };

  const validateAllFields = () => {
    const required = ["institution", "name", "email", "date", "demoType"];
    const nextErrors = {};
    required.forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) nextErrors[field] = error;
    });
    return nextErrors;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextValue =
      name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;
    setFormData((current) => ({ ...current, [name]: nextValue }));
    if (formTried) {
      setErrors((current) => ({ ...current, [name]: validateField(name, nextValue) }));
    }
  };

  const handleDemoTypeChange = (value) => {
    setFormData((current) => ({ ...current, demoType: value }));
    if (formTried) {
      setErrors((current) => ({ ...current, demoType: validateField("demoType", value) }));
    }
  };

  const buildPayload = () => ({
    institution: formData.institution.trim(),
    college_name: formData.institution.trim(),
    name: formData.name.trim(),
    person_name: formData.name.trim(),
    role: formData.role.trim(),
    email: formData.email.trim(),
    phone: formData.phone.replace(/\D/g, "").slice(0, 10),
    students: formData.size,
    size: formData.size,
    lms: formData.lms,
    demoDate: formData.date,
    date: formData.date,
    demoType: formData.demoType,
    demo_type: formData.demoType === "online" ? "Online" : "Offline",
    message: formData.message.trim(),
    comments: formData.message.trim(),
    source: "medsy web frontend",
  });

  const requestApiFunc = async () => {
    setShowLoader(true);
    setFormFailed("");
    try {
      const res = await postRequestApi(buildPayload());
      if (res.ok) {
        setIsSuccessPopupOpen(true);
        return;
      }
      const body = await res.json().catch(() => ({}));
      setFormFailed(body?.error || "We couldn't send your request just now. Please try again.");
    } catch (error) {
      console.log(error);
      setFormFailed("We couldn't send your request just now. Please try again.");
    } finally {
      setShowLoader(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateAllFields();
    setErrors(nextErrors);
    setFormTried(true);
    if (Object.keys(nextErrors).length) return;
    await requestApiFunc();
  };

  const handleClose = () => {
    setFormData(EMPTY_FORM);
    setErrors({});
    setFormTried(false);
    setFormFailed("");
    onClose?.();
  };

  const fieldClass = (name) => (
    formTried && errors[name] ? "campus-demo-field is-error" : "campus-demo-field"
  );

  return (
    <div className="demo-popup-overlay" onClick={handleClose}>
      <div
        className="demo-popup-box campus-demo-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="campus-demo-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="campus-demo-close"
          onClick={handleClose}
          aria-label="Close"
        >
          ×
        </button>

        <div className="campus-demo-header">
          <h2 id="campus-demo-title">Request a campus demo</h2>
          <p>
            Tell us about your campus and we&apos;ll tailor the walkthrough. Starred details are required.
          </p>
        </div>

        {formFailed ? (
          <p className="campus-demo-form-status" role="alert">{formFailed}</p>
        ) : null}

        <form className="campus-demo-form" onSubmit={handleSubmit}>
          <label className={fieldClass("institution")}>
            <span>Institution name *</span>
            <input
              type="text"
              name="institution"
              value={formData.institution}
              onChange={handleChange}
              autoComplete="organization"
            />
            {formTried && errors.institution ? (
              <small>{errors.institution}</small>
            ) : null}
          </label>

          <label className={fieldClass("name")}>
            <span>Your name *</span>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
            />
            {formTried && errors.name ? <small>{errors.name}</small> : null}
          </label>

          <label className="campus-demo-field">
            <span>Role / designation</span>
            <input
              type="text"
              name="role"
              value={formData.role}
              onChange={handleChange}
              autoComplete="organization-title"
            />
          </label>

          <label className={fieldClass("email")}>
            <span>Work email *</span>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
            />
            {formTried && errors.email ? <small>{errors.email}</small> : null}
          </label>

          <label className="campus-demo-field">
            <span>Phone</span>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              autoComplete="tel"
              inputMode="numeric"
              maxLength={10}
              pattern="[0-9]{0,10}"
            />
          </label>

          <label className="campus-demo-field">
            <span>Number of students</span>
            <select name="size" value={formData.size} onChange={handleChange}>
              {SIZE_OPTIONS.map((option) => (
                <option key={option.value || "empty"} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="campus-demo-field">
            <span>Current LMS</span>
            <select name="lms" value={formData.lms} onChange={handleChange}>
              {LMS_OPTIONS.map((option) => (
                <option key={option.value || "empty"} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="campus-demo-field campus-demo-field--wide">
            <span>Anything we should know?</span>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows={3}
            />
          </label>

          <label className={fieldClass("date")}>
            <span>Demo date *</span>
            <input
              type="date"
              name="date"
              value={formData.date}
              min={getTodayDateValue()}
              onChange={handleChange}
            />
            {formTried && errors.date ? <small>{errors.date}</small> : null}
          </label>

          <div className={`campus-demo-field campus-demo-field--segment ${formTried && errors.demoType ? "is-error" : ""}`}>
            <span>Demo type *</span>
            <div className="campus-demo-segmented" role="group" aria-label="Demo type">
              {DEMO_TYPE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={formData.demoType === option.value ? "is-active" : ""}
                  onClick={() => handleDemoTypeChange(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            {formTried && errors.demoType ? <small>{errors.demoType}</small> : null}
          </div>

          <div className="campus-demo-actions">
            <button type="submit" className="campus-demo-submit">
              Request campus demo
            </button>
          </div>
        </form>

        <p className="campus-demo-footnote">We never share your details.</p>
      </div>

      {isSuccessPopupOpen ? (
        <RequestSuccessPopup
          isPopupOpen={isSuccessPopupOpen}
          setIsPopupOpen={setIsSuccessPopupOpen}
          onClose={handleClose}
        />
      ) : null}
      {showLoader ? <Loader /> : null}
    </div>
  );
};

export default RequestDemoPopup;
