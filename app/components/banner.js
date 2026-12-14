import React from "react";
import "../styles/scss/components/banner.scss";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Image from "next/image";

const markdownData = `
# First Year MBBS

## Anatomy

### Unit 1: General Anatomy

#### 🔹 Introduction to Anatomy
- Definition and subdivisions: Gross anatomy, Microscopic anatomy, Developmental anatomy
- Anatomical position and terms of location

#### 🔹 Tissues of the Body
- *Epithelial Tissue*  
  Types: Simple, Stratified  
  Functions: Protection, Absorption, Secretion  
- *Connective Tissue*  
  Types: Loose (Areolar), Dense, Cartilage, Bone, Blood

---

### Unit 2: Upper Limb

#### 🔹 Bones of Upper Limb
- Clavicle, Scapula, Humerus, Radius, Ulna
- Ossification and surface anatomy

#### 🔹 Brachial Plexus
- Roots, Trunks, Divisions, Cords, Branches (Mnemonic: *Randy Travis Drinks Cold Beer*)

---

##  Physiology

### Unit 1: General Physiology

#### 🔹 Cell Structure and Function
- Cell membrane, organelles
- Transport mechanisms: Diffusion, Osmosis, Active transport

#### 🔹 Homeostasis
- Definition and examples
- Role of feedback mechanisms

---

### Unit 2: Blood

#### 🔹 Composition and Functions
- RBCs, WBCs, Platelets, Plasma
- Hemoglobin and Oxygen transport

#### 🔹 Blood Groups
- ABO and Rh systems
- Clinical relevance in transfusions

---

##  Biochemistry

### Unit 1: Biomolecules

#### 🔹 Carbohydrates
- Monosaccharides, Disaccharides, Polysaccharides
- Functions and metabolism overview

#### 🔹 Proteins
- Amino acids, peptide bonds
- Structure (Primary to Quaternary), functions

---

### Unit 2: Enzymes

#### 🔹 Classification and Mechanism
- IUBMB classification
- Factors affecting enzyme activity

#### 🔹 Clinical Enzymology
- Enzymes in diagnosis: ALT, AST, ALP
`;

const Banner = ({ seodata }) => {
  return (
    <>
      {seodata && (
        <div className='banner-container'>
          <div className='banner-inner-container'>
            <div className='image-container'>
              {seodata?.meta_image_url ? (
                <Image
                  src={seodata.meta_image_url}
                  alt='banner'
                  layout='responsive'
                  width={500}
                  height={300}
                  className='banner-img'
                />
              ) : (
                <span className='banner-text'>No Image Available</span>
              )}
            </div>

            <div className='content-container d-flex-gap-col'>
              <div className='content-header d-flex-col'>
                {/* <p>{seodata?.name}</p> */}
                {/* <p>3 Subjects Completed</p> */}
              </div>
              <div className='content-body d-flex-col'>
                {seodata?.meta_content ? (
                  <Markdown remarkPlugins={[remarkGfm]}>
                    {seodata?.meta_content}
                  </Markdown>
                ) : (
                  <span className='banner-text'>No Content Available</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* )} */}
    </>
  );
};

export default Banner;
