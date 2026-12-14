"use client";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import LanguageIcon from "@mui/icons-material/Language";
import CallIcon from "@mui/icons-material/Call";
import MailIcon from "@mui/icons-material/Mail";
import "../styles/scss/components/supportContent.scss";

const SupportContent = () => {
  return (
    <div className="support-content-main-wrapper d-flex-col gap-16">
      <div className="support-docs-wrapper w-100 d-flex-js d-flex-al">
        <div className="about-details-main-wrapper">
          <span className="about-text-bold">
            MedsyAi | A product of Blue Silicon Infotech Pvt Ltd
          </span>

          <div className="abouts-with-icon">
            <div>
              <LocationOnIcon className="about-icon" />
            </div>
            <span className="about-text-normal width-70">
              No:11, Platinum Towers, Third Floor, Old Trunk Road, Pallavarm,
              Chennai - 600 043
            </span>
          </div>
        </div>
        <div className="about-details-main-wrapper">
          <span className="about-text-bold">
            Join the Revolution in Medical Education
          </span>

          <div className="abouts-email-mobile-wrapper">
            <div className="abouts-with-icon">
              <span>
                {" "}
                <LanguageIcon className="about-icon" />
              </span>
              <span className="about-text-normal">
                Visit Us at www.medsy.ai
              </span>
            </div>
            <div className="abouts-with-icon email-icon-wrapper">
              <div className="abouts-with-icon">
                <span>
                  {" "}
                  <MailIcon className="about-icon" />
                </span>
                <span className="about-text-normal">info@medsy.ai</span>
              </div>

              <div className="abouts-with-icon">
                <span>
                  {" "}
                  <CallIcon className="about-icon" />
                </span>
                <span className="about-text-normal">+91 9962 001 111</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* <span className="support-content-title">Content</span>
      <p className="support-content">
        Lorem ipsum dolor sit amet consectetur. Pellentesque eu mollis in
        tristique sodales mauris vestibulum nisl odio. Tristique condimentum
        dignissim leo sit augue feugiat. Porta donec aliquet mi diam non odio.
        Justo proin bibendum aliquet scelerisque viverra consequat arcu egestas
        ut. Felis euismod neque lectus maecenas id suspendisse.
      </p>
      <p className="support-content">
        Tellus at nisi et fermentum porttitor senectus ut lobortis. Ultrices
        nibh at eget luctus pulvinar. Eget sit neque lectus fringilla egestas
        ut. Et neque gravida nisl donec pulvinar arcu non iaculis pulvinar.
        Malesuada orci egestas volutpat sed sagittis felis turpis amet. Non enim
        vitae ipsum donec tempor volutpat sollicitudin elementum consectetur.
        Amet hac pellentesque justo orci placerat aliquam. Semper ultrices purus
        odio sit arcu nulla aliquet arcu quis. Turpis in libero quis magna
        mattis pellentesque. Mollis eu lobortis quam congue nullam. Cursus
        molestie laoreet id ac morbi leo fermentum. Dapibus mattis commodo nunc
        in egestas. Ultricies vulputate sit convallis feugiat cursus.
      </p>
      <p className="support-content">
        Tellus scelerisque lacus odio turpis velit eget nulla hendrerit. Urna
        scelerisque consectetur non etiam. Egestas sapien quis ultrices sociis
        amet. Diam quis et erat nisi nibh tempor varius. Neque odio est netus
        sed morbi augue ac faucibus dolor. Convallis enim ultrices tincidunt
        ultricies ut tellus vitae nulla enim. Turpis neque lacus est morbi
        fringilla ultricies vitae. Nisi quam commodo commodo pellentesque quam
        non adipiscing morbi faucibus. Ullamcorper dictum semper habitant nisi.
        Sem dictumst risus luctus sem elit. Accumsan sed sollicitudin vehicula
        odio egestas est pulvinar ac. Ac eget eget elementum ipsum tellus
        aliquet adipiscing placerat consequat. Felis nulla commodo diam egestas
        sit sollicitudin dolor ridiculus.
      </p> */}
    </div>
  );
};
export default SupportContent;
