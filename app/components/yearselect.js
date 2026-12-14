"use client";

import React, { useState } from "react";
import Image from "next/image";
import "../styles/scss/yearwise.scss";

const YearSelect = () => {
  const [activeTab, setActiveTab] = useState("first");

  const SubjectSummary = () => (
    <div className={`subject-summary year-${activeTab}`}>
      <h3>Subject Summary</h3>

      <div className="summary-cards">
        <div className="summary-card">
          <div className="icon-wrapper">
            <Image src="/assests/svg/total-topics.svg" alt="" width={30} height={30} />
          </div>
          <div className="card-text">
            <p>Total Topics</p>
            <strong>0000</strong>
          </div>
        </div>

        <div className="summary-card">
          <div className="icon-wrapper">
            <Image src="/assests/svg/total-competencies.svg" alt="" width={30} height={30} />
          </div>
          <div className="card-text">
            <p>Total Competencies</p>
            <strong>0000</strong>
          </div>
        </div>

        <div className="summary-card">
          <div className="icon-wrapper">
            <Image src="/assests/svg/topic-level.svg" alt="" width={30} height={30} />
          </div>
          <div className="card-text">
            <p>Topic Level Test Series</p>
            <strong>0000</strong>
          </div>
        </div>

        <div className="summary-card">
          <div className="icon-wrapper">
            <Image src="/assests/svg/subject-level.svg" alt="" width={30} height={30} />
          </div>
          <div className="card-text">
            <p>Subject Level Exams</p>
            <strong>0000</strong>
          </div>
        </div>
      </div>

      <div className="start-learning-btn">
        <button>Start Learning</button>
      </div>
    </div>
  );

  const tabs = [
    { id: "first", label: "First Year MBBS" },
    { id: "second", label: "Second Year MBBS" },
    { id: "third", label: "Third Year MBBS" },
    { id: "fourth", label: "Fourth Year MBBS" },
  ];

  const subjectsByYear = {
    first: [
      { label: "Human Anatomy", active: true },
      { label: "Physiology" },
      { label: "Biochemistry" },
    ],
    second: [
      { label: "Pathology", active: true },
      { label: "Pharmacology" },
      { label: "Microbiology" },
    ],
    third: [
      { label: "Forensic Medicine & Toxicology", active: true  },
      { label: "Community Medicine"},
    ],
    fourth: [
      { label: "Otolaryngology (ENT)", active: true  },
      { label: "Ophthalmology" },
      { label: "General Medicine" },
      { label: "Paediatrics" },
      { label: "Psychiatry" },
      { label: "General Surgery"},
      { label: "Obstetrics and Gynaecology" },
      { label: "Orthopaedics" },
      { label: "Dermatology, Venereology and Leprosy" },
      { label: "Anaesthesiology" },
      { label: "Radiology" },
    ],
  };

  const [activeSubject, setActiveSubject] = useState(
    subjectsByYear.first.find((s) => s.active)?.label
  );

  const subjectDetails = {
    // First Year
    "Human Anatomy": {
      title: "Human Anatomy",
      description:
        "Human Anatomy explores the structure of the human body, studying organs, tissues, and systems to understand their physical arrangement and organization.",
      image: "/assests/svg/human-anatomay.svg", 
      imageSize: { width: 69.375, height: 70.917 }, 
    },
    Physiology: {
      title: "Physiology",
      description:
        "Physiology examines the functions of body parts and systems, focusing on how they work together to maintain life and ensure the body operates efficiently.",
      image: "/assests/svg/physiology.svg",
      imageSize: { width: 72.458, height: 52.988 }, 
    },
    Biochemistry: {
      title: "Biochemistry",
      description:
        "Biochemistry delves into the chemical processes within the body, including the roles of biomolecules like proteins, carbohydrates, lipids, and nucleic acids in maintaining cellular and systemic functions.",
      image: "/assests/svg/biochemistry.svg", 
      imageSize: { width: 65.521, height: 63.979 }, 
    },
    // Second Year
    Pathology: {
      title: "Pathology",
      description:
        "Pathology for MBBS Students focuses on the mechanisms of disease, structural and functional changes in cells and tissues, and their clinical relevance, forming the basis for accurate diagnosis and effective treatment.",
      image: "/assests/svg/pathology.svg",
      imageSize: { width: 61, height: 61 }, 
    },
    Pharmacology: {
      title: "Pharmacology",
      description:
        "Pharmacology for MBBS Students focuses on the principles of drug action, therapeutic uses, side effects, and interactions, providing the foundation for rational prescribing and effective patient care.",
      image: "/assests/svg/pharmacology.svg",
      imageSize: { width: 65, height: 65 }, 
    },
    Microbiology: {
      title: "Microbiology",
      description:
        "Microbiology focuses on microorganisms and their role in human health, disease, immunity, and clinical diagnosis, forming the basis for infection prevention and treatment.",
      image: "/assests/svg/microbiology.svg",
      imageSize: { width: 66, height: 69 }, 
    },
    // Third Year
    "Forensic Medicine & Toxicology": {
      title: "Forensic Medicine & Toxicology",
      description:
        "Forensic Medicine for MBBS students focuses on applying medical knowledge to legal matters, including post-mortem examinations, injury analysis, and toxicology. It help students evaluate medico-legal cases and death investigations.",
      image: "/assests/svg/forensic.svg",
      imageSize: { width: 58, height: 64 }, 
    },
    "Community Medicine": {
      title: "Community Medicine",
      description:
        "Community Medicine for MBBS students focuses on public health, preventive care, and health promotion. It includes epidemiology, disease prevention strategies, and implementing health programs. Students learn to address community health problems and improve population well-being.",
      image: "/assests/svg/community-medicine.svg",
      imageSize: { width: 61, height: 61 }, 
    },
    // Fourth Year
    "Otolaryngology (ENT)": {
      title: "Otolaryngology (ENT)",
      description:
        "ENT covers the evaluation and treatment of disorders of the ear, nose, throat, and related structures, with emphasis on infections, hearing loss, nasal obstructions, and head & neck examinations.",
      image: "/assests/svg/otolaryngology.svg",
      imageSize: { width: 55, height: 64 }, 
    },
    Ophthalmology: {
      title: "Ophthalmology",
      description:
        "Ophthalmology trains students in the diagnosis and management of common eye diseases, ocular emergencies, vision screening, and principles of eye surgeries including blindness prevention.",
      image: "/assests/svg/ophthalmology.svg",
      imageSize: { width: 73, height: 58 }, 
    },
    "General Medicine": {
      title: "General Medicine",
      description:
        "General Medicine equips students to diagnose, manage, and treat a broad spectrum of adult illnesses by integrating clinical reasoning with pathophysiological understanding and evidence-based therapies.",
      image: "/assests/svg/general-medicine.svg",
      imageSize: { width: 65, height: 69 }, 
    },
    Paediatrics: {
      title: "Paediatrics",
      description:
        "Pediatrics addresses the health and diseases of neonates, infants, children, and adolescents, emphasizing growth monitoring, immunization, developmental assessment, and pediatric emergencies.",
      image: "/assests/svg/paediatrics.svg",
      imageSize: { width: 72, height: 76 }, 
    },
    Psychiatry: {
      title: "Psychiatry",
      description:
        "Psychiatry introduces the diagnosis and management of mental health disorders, promoting holistic care through pharmacotherapy, psychotherapy, and community-based interventions.",
      image: "/assests/svg/psychiatry.svg",
      imageSize: { width: 52, height: 65 }, 
    },
    "General Surgery": {
      title: "General Surgery",
      description:
        "General Surgery focuses on the principles of surgical care, including diagnosis, pre- and post-operative management, and operative techniques for common surgical conditions across various systems.",
      image: "/assests/svg/general-surgery.svg",
      imageSize: { width: 60, height: 59 }, 
    },
    "Obstetrics and Gynaecology": {
      title: "Obstetrics and Gynaecology",
      description:
        "Obstetrics & Gynaecology trains students in the healthcare of women, covering normal and high-risk pregnancies, childbirth, reproductive health, and common gynaecological disorders.",
      image: "/assests/svg/obstetrics.svg",
      imageSize: { width: 75, height: 74 }, 
    },
    Orthopaedics: {
      title: "Orthopaedics",
      description:
        "Orthopaedics deals with the diagnosis and management of musculoskeletal disorders, trauma, fractures, and congenital abnormalities, with a focus on rehabilitation and functional recovery.",
      image: "/assests/svg/orthopaedics.svg",
      imageSize: { width: 53, height: 75 }, 
    },
    "Dermatology, Venereology and Leprosy": {
      title: "Dermatology, Venereology and Leprosy",
      description:
        "DVL imparts knowledge on skin diseases, sexually transmitted infections, and leprosy, focusing on clinical identification, diagnosis, and appropriate pharmacological and procedural treatments.",
      image: "/assests/svg/dermatology.svg",
      imageSize: { width: 66, height: 66 }, 
    },
    Anaesthesiology: {
      title: "Anaesthesiology",
      description:
        "Anesthesiology teaches principles of perioperative care, pain management, resuscitation, and critical care, focusing on safe anesthesia practices and life-support techniques.",
      image: "/assests/svg/anaesthesiology.svg",
      imageSize: { width: 64, height: 68 }, 
    },
    Radiology: {
      title: "Radiology",
      description:
        "Radiology focuses on medical imaging to diagnose and treat diseases using X-rays, MRI, CT scans, and ultrasounds.",
      image: "/assests/svg/radiology.svg",
      imageSize: { width: 61, height: 68 }, 
    },
  };

  return (
    <div className="year-select-wrapper">
      <div className="content-container">
        {/* Tabs */}
        <div className="tabs-container">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`tab-button ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => {
                setActiveTab(tab.id);
                const firstActive =
                  subjectsByYear[tab.id].find((s) => s.active) ||
                  subjectsByYear[tab.id][0];
                setActiveSubject(firstActive?.label);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {/* LEFT SIDE - Subject List */}
          <div className={`subject-box ${activeTab === "fourth" ? "year-fourth-subject-box" : ""}`}>
            {subjectsByYear[activeTab].map((subject, index) => (
              <div
                className={`subject-row ${activeTab === "fourth" ? "year-fourth-subject-row" : ""}`}
                key={index}
                onClick={() => setActiveSubject(subject.label)}
              >
                <div className={`icon-wrapper ${activeSubject === subject.label ? "active" : ""}`}>
                  <Image
                    src="/assests/svg/bookImg.svg"
                    alt="subject"
                    className="bookimg"
                    width={18}
                    height={14}
                  />
                </div>
                <span
                  className={`subject-text ${activeTab === "fourth" ? "year-fourth-subject-text" : ""} ${activeSubject === subject.label ? "active" : ""}`}
                >
                  {subject.label}
                </span>
              </div>
            ))}
          </div>

          {/* RIGHT SIDE - Subject Details */}
          <div className="subject-details-wrapper">
            <div className="subject-details">
              {subjectDetails[activeSubject] && (
                <>
                  <div className="subject-image">
                    <Image
                      src={subjectDetails[activeSubject].image}
                      alt={subjectDetails[activeSubject].title}
                      width={subjectDetails[activeSubject].imageSize?.width || 120}
                      height={subjectDetails[activeSubject].imageSize?.height || 120}
                      className={subjectDetails[activeSubject].imageClass || ""}
                      style={{
                        objectFit: 'contain',
                        maxWidth: '100%',
                        maxHeight: '100%'
                      }}
                    />
                  </div>

                  <div className="subject-text-content">
                    <h2>{subjectDetails[activeSubject].title}</h2>
                    <p>{subjectDetails[activeSubject].description}</p>
                  </div>
                </>
              )}
            </div>
            {activeTab === "fourth" && <SubjectSummary />}
          </div>
        </div>

        {activeTab !== "fourth" && <SubjectSummary />}
      </div>
    </div>
  );  
};

export default YearSelect;